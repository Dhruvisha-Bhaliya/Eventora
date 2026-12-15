from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation
import logging
import uuid

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from app.database import get_db

from app.models.events import Event
from app.models.event_attendance_settings import EventAttendanceSettings
from app.models.users import User
from app.models.registrations import Registration
from app.models.event_custom_fields import EventCustomField
from app.models.registration_field_values import RegistrationFieldValue
from app.models.event_food_menu import EventFoodMenu
from app.routers.auth import get_current_user
from app.utils.event_capabilities import get_event_capabilities
from app.models.speaker import Speaker
from app.models.session_speaker import SessionSpeaker
from app.models.event_speaker import EventSpeaker
from app.models.event_sessions import EventSession
from app.models.refunds import Refund
from app.models.payments import Payment
from app.models.notifications import Notification
from app.services.event_session_storage import (
    delete_registration_sessions,
    get_all_registration_sessions,
    get_event_session_settings,
    get_registration_sessions,
    save_registration_sessions,
)
from app.services.payment_service import issue_ticket
from app.services.waitlist_service import (
    active_waitlist_offer_count,
    expire_waitlist_offers,
    get_active_waitlist_entry,
    get_registration_count,
    resequence_waitlist,
)
from app.services.event_deadline import check_registration_open
from app.services.activity_log_service import get_request_ip, log_activity
def generate_registration_number():
    return f"EVR-{uuid.uuid4().hex[:8].upper()}"

router = APIRouter(
    prefix="/registrations",
    tags=["Event Registrations"]
)
logger = logging.getLogger(__name__)

#------#

def get_session_registration_counts(db: Session, event_id: int) -> dict[int, int]:
    registrations = (
        db.query(Registration.registration_id)
        .filter(
            Registration.event_id == event_id,
            Registration.status.in_(["CONFIRMED", "PENDING_PAYMENT"]),
        )
        .all()
    )
    active_registration_ids = {
        int(row[0]) for row in registrations
    }
    counts: dict[int, int] = {}
    for registration_id, details in get_all_registration_sessions().items():
        if int(registration_id) not in active_registration_ids:
            continue
        for item in details.get("sessions", []):
            session_id = int(item["session_id"])
            counts[session_id] = counts.get(session_id, 0) + 1
    return counts


@router.get("/form/{event_id}")
def get_registration_form(
    event_id: int,
    db: Session = Depends(get_db)
):

    # --------------------------------------------------------
    # 1. Find Event
    # --------------------------------------------------------

    event = (
        db.query(Event)
        .filter(
            Event.event_id == event_id
        )
        .first()
    )

    if not event:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    # --------------------------------------------------------
    # 2. Check Event Status
    # --------------------------------------------------------

    if event.status != "PUBLISHED":

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Registration is available only for published events"
        )

    # --------------------------------------------------------
    # 3. Get Custom Fields
    # --------------------------------------------------------

    custom_fields = (
        db.query(EventCustomField)
        .filter(
            EventCustomField.event_id == event_id
        )
        .order_by(
            EventCustomField.display_order
        )
        .all()
    )

    # --------------------------------------------------------
    # 4. Get Event Capabilities
    # --------------------------------------------------------

    capabilities = dict(
        get_event_capabilities(event.event_type)
    )
    attendance_settings = (
        db.query(EventAttendanceSettings)
        .filter(
            EventAttendanceSettings.event_id == event.event_id,
            EventAttendanceSettings.enabled.is_(True),
        )
        .first()
    )
    if attendance_settings:
        capabilities["attendance"] = True
        capabilities["ticket"] = True
        capabilities["qr"] = True

    capacity_remaining = max(
        0,
        event.capacity
        - get_registration_count(db, event_id)
        - active_waitlist_offer_count(db, event_id),
    )

    food_items = (
        db.query(EventFoodMenu)
        .filter(EventFoodMenu.event_id == event_id)
        .order_by(
            EventFoodMenu.food_category.asc(),
            EventFoodMenu.item_name.asc(),
        )
        .all()
    )

    food_menu = [
        {
            "menu_id": food.menu_id,
            "event_id": food.event_id,
            "item_name": food.item_name,
            "food_category": food.food_category,
            "description": food.description,
            "is_vegetarian": food.is_vegetarian,
            "price": str(food.price),
        }
        for food in food_items
    ]

    # --------------------------------------------------------
    # 6. Get Event Speakers
    # --------------------------------------------------------
    event_speaker_rows = (
        db.query(EventSpeaker, Speaker)
        .join(
            Speaker,
            Speaker.speaker_id == EventSpeaker.speaker_id,
        )
        .filter(
            EventSpeaker.event_id == event_id,
            Speaker.is_active.is_(True),
        )
        .order_by(EventSpeaker.display_order)
        .all()
    )

    event_speakers = [
        {
            "speaker_id": speaker.speaker_id,
            "full_name": speaker.full_name,
            "job_title": speaker.job_title,
            "company_name": speaker.company_name,
            "bio": speaker.bio,
            "expertise": speaker.expertise,
            "profile_image_url": speaker.profile_image_url,
            "linkedin_url": (
                str(speaker.linkedin_url)
                if speaker.linkedin_url else None
            ),
            "speaker_role": assignment.speaker_role,
            "display_order": assignment.display_order,
        }
        for assignment, speaker in event_speaker_rows
    ]

    # --------------------------------------------------------
    # 7. Get Sessions & Session Speakers
    # --------------------------------------------------------
    event_sessions = (
        db.query(EventSession)
        .filter(EventSession.session_event_id == event_id)
        .order_by(
            EventSession.display_order,
            EventSession.start_datetime,
        )
        .all()
    )

    sessions = []
    session_settings = get_event_session_settings(event_id)
    session_registration_counts = get_session_registration_counts(db, event_id)

    for session in event_sessions:
        settings = session_settings.get(str(session.session_id), {})
        session_speaker_rows = (
            db.query(SessionSpeaker, Speaker)
            .join(
                Speaker,
                Speaker.speaker_id == SessionSpeaker.speaker_id,
            )
            .filter(
                SessionSpeaker.session_id == session.session_id,
                Speaker.is_active.is_(True),
            )
            .order_by(SessionSpeaker.display_order)
            .all()
        )

        session_speakers = [
            {
                "speaker_id": speaker.speaker_id,
                "full_name": speaker.full_name,
                "job_title": speaker.job_title,
                "company_name": speaker.company_name,
                "bio": speaker.bio,
                "expertise": speaker.expertise,
                "profile_image_url": speaker.profile_image_url,
                "linkedin_url": (
                    str(speaker.linkedin_url)
                    if speaker.linkedin_url else None
                ),
                "speaker_role": assignment.speaker_role,
                "display_order": assignment.display_order,
            }
            for assignment, speaker in session_speaker_rows
        ]

        sessions.append({
            "session_id": session.session_id,
            "session_name": session.session_name,
            "description": session.description,
            "start_datetime": session.start_datetime,
            "end_datetime": session.end_datetime,
            "display_order": session.display_order,
            "venue_name": settings.get("venue_name") or event.venue_name,
            "price": settings.get("price", "0.00"),
            "is_optional": settings.get("is_optional", False),
            "registration_open": settings.get("registration_open", True),
            "capacity": settings.get("capacity"),
            "capacity_remaining": (
                max(0, int(settings["capacity"]) - session_registration_counts.get(session.session_id, 0))
                if settings.get("capacity") is not None
                else None
            ),
            "duration_minutes": max(
                0,
                int((session.end_datetime - session.start_datetime).total_seconds() // 60),
            ),
            "speakers": session_speakers,
        })

    # --------------------------------------------------------
    # 5. Return Event + Capabilities + Fields
    # --------------------------------------------------------

    return {

        "event": {

            "event_id":
                event.event_id,

            "title":
                event.title,

            "description":
                event.description,

            "event_type":
                event.event_type,

            "banner_url":
                event.banner_url,

            "start_datetime":
                event.start_datetime,

            "end_datetime":
                event.end_datetime,

            "registration_deadline":
                event.registration_deadline,

            "venue_name":
                event.venue_name,

            "address":
                event.address,

            "latitude":
                str(event.latitude)
                if event.latitude is not None
                else None,

            "longitude":
                str(event.longitude)
                if event.longitude is not None
                else None,

            "capacity":
                event.capacity,

            "capacity_remaining":
                capacity_remaining,

            "price":
                str(event.price),

            "currency":
                event.currency,

            "is_paid":
                event.is_paid,

            "status":
                event.status

        },

        
        "food_menu": food_menu,
        "speakers": event_speakers,
        "sessions": sessions,

        # ------------------------------------------
        # Event Feature Configuration
        # ------------------------------------------

        "capabilities":
            capabilities,

        # ------------------------------------------
        # Custom Registration Fields
        # ------------------------------------------

        "fields": [

            {

                "field_id":
                    field.field_id,

                "field_name":
                    field.field_name,

                "field_type":
                    field.field_type,

                "is_required":
                    field.is_required,

                "display_order":
                    field.display_order,

                "options":
                    field.options
            }

            for field in custom_fields
        ]
    }


@router.get("/my")
def get_my_registrations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != "ATTENDEE":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only attendees can view registrations"
        )

    # Query all registrations for the logged-in user, joining with Event
    results = (
        db.query(Registration, Event)
        .join(Event, Registration.event_id == Event.event_id)
        .filter(Registration.participant_id == current_user.user_id)
        .order_by(Registration.registration_id.desc())
        .all()
    )

    registrations_list = []
    for reg, event in results:
        registrations_list.append({
            "registration_id": reg.registration_id,
            "registration_number": reg.registration_number,
            "event_id": reg.event_id,
            "event_title": event.title,
            "banner_url": event.banner_url,             # <-- Added event banner
            "venue_name": event.venue_name,             # <-- Added venue name
            "start_datetime": event.start_datetime,     # <-- Added start date/time
            "end_datetime": event.end_datetime,         # <-- Added end date/time
            "status": reg.status,
            "total_amount": str(reg.total_amount),
            "currency": getattr(event, "currency", getattr(reg, "currency", "INR")), # <-- Pull currency from event or registration
            "sessions": get_registration_sessions(reg.registration_id),
        })

    return registrations_list

# ============================================================
# ADMIN - GET ALL PARTICIPANTS / REGISTRATIONS
# ============================================================

@router.get("/admin/all")
def get_all_participants(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Only organizers can access the participants dashboard
    if current_user.role != "ORGANIZER":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only organizers can view participants"
        )

    results = (
        db.query(Registration, User, Event)
        .join(
            User,
            Registration.participant_id == User.user_id
        )
        .join(
            Event,
            Registration.event_id == Event.event_id
        )
        .order_by(
            Registration.registration_id.desc()
        )
        .all()
    )

    participants = []

    for registration, user, event in results:
        participants.append({
            "registration_id": registration.registration_id,
            "registration_number": registration.registration_number,

            # Participant information
            "participant_id": user.user_id,
            "participant_name": user.full_name,
            "email": user.email,
            "phone": user.phone,
            "profile_image_url": user.profile_image_url,

            # Event information
            "event_id": event.event_id,
            "event_title": event.title,

            # Registration information
            "status": registration.status,
            "total_amount": str(registration.total_amount),
            "currency": getattr(event, "currency", "INR"),

            # Correct Registration timestamp
            "registered_at": registration.registered_at,
        })

    return participants

# ============================================================
# CREATE EVENT REGISTRATION
# ============================================================

@router.post(
    "/",
    status_code=status.HTTP_201_CREATED
)
async def create_registration(
    event_id: int,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # --------------------------------------------------------
    # 1. Check User Role
    # --------------------------------------------------------

    if current_user.role != "ATTENDEE":

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only attendees can register for events"
        )

    # --------------------------------------------------------
    # 2. Find Event
    # --------------------------------------------------------

    event = (
        db.query(Event)
        .filter(
            Event.event_id == event_id
        )
        .with_for_update()
        .first()
    )

    if not event:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    # --------------------------------------------------------
    # 3. Check Event Status
    # --------------------------------------------------------

    if event.status != "PUBLISHED":

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Registration is available only for published events"
        )

    try:
        body = await request.json()
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Registration details must be valid JSON.",
        ) from None

    if body is None:
        body = {}
    if not isinstance(body, dict):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Registration details must be a JSON object.",
        )

    if "field_values" in body or "session_ids" in body:
        field_values = body.get("field_values", {})
        requested_session_ids = body.get("session_ids", [])
    else:
        field_values = body
        requested_session_ids = []

    if not isinstance(field_values, dict):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Registration field values must be an object.",
        )
    if not isinstance(requested_session_ids, list) or any(
        isinstance(session_id, bool) or not str(session_id).isdigit()
        for session_id in requested_session_ids
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Selected event sessions are invalid.",
        )
    requested_session_ids = [int(session_id) for session_id in requested_session_ids]
    if len(set(requested_session_ids)) != len(requested_session_ids):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A session cannot be selected more than once.",
        )

    # --------------------------------------------------------
    # 4. Check Registration Deadline
    # --------------------------------------------------------

    if not check_registration_open(event):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Registration deadline has passed or the event has ended. You cannot register for this event."
        )

    # --------------------------------------------------------
    # 5. Check Duplicate Registration
    # --------------------------------------------------------

    existing_registration = (
        db.query(Registration)
        .filter(
            Registration.event_id == event_id,
            Registration.participant_id == current_user.user_id
        )
        .order_by(Registration.registration_id.desc())
        .first()
    )

    if existing_registration:
        if existing_registration.status not in ["CANCELLED", "REJECTED"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You are already registered for this event",
            )

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "You already have a cancelled registration. "
                "Use the appropriate registration or repayment flow."
            ),
    )
    # --------------------------------------------------------
    # 6. Check Event Capacity
    # --------------------------------------------------------

    expire_waitlist_offers(db, event_id)
    waitlist_entry = get_active_waitlist_entry(
        db,
        event_id,
        current_user.user_id,
    )
    registered_count = (
        db.query(Registration)
        .filter(
            Registration.event_id == event_id,
            Registration.status.in_(
                [
                    "CONFIRMED",
                    "PENDING_PAYMENT"
                ]
            )
        )
        .count()
    )

    active_offers = active_waitlist_offer_count(db, event_id)
    has_seat_offer = (
        waitlist_entry is not None
        and waitlist_entry.status == "PROMOTED"
        and waitlist_entry.promoted_at is not None
    )
    if registered_count + active_offers >= event.capacity and not has_seat_offer:

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Event is full"
        )

    # --------------------------------------------------------
    # 7. Get Custom Fields
    # --------------------------------------------------------

    custom_fields = (
        db.query(EventCustomField)
        .filter(
            EventCustomField.event_id == event_id
        )
        .order_by(
            EventCustomField.display_order
        )
        .all()
    )

    field_values = field_values or {}

    # --------------------------------------------------------
    # 8. Validate Required Custom Fields
    # --------------------------------------------------------

    for field in custom_fields:

        value = field_values.get(
            str(field.field_id)
        )

        if field.is_required:

            if (
                value is None
                or str(value).strip() == ""
            ):

                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=(
                        f"{field.field_name} is required"
                    )
                )

    # --------------------------------------------------------
    # 9. Validate Submitted Field IDs
    # --------------------------------------------------------

    valid_field_ids = {

        str(field.field_id)

        for field in custom_fields
    }

    for submitted_field_id in field_values.keys():

        if (
            str(submitted_field_id)
            not in valid_field_ids
        ):

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    f"Invalid custom field: "
                    f"{submitted_field_id}"
                )
            )

    event_sessions = (
        db.query(EventSession)
        .filter(EventSession.session_event_id == event_id)
        .order_by(EventSession.start_datetime, EventSession.display_order)
        .all()
    )
    session_settings = get_event_session_settings(event_id)
    known_sessions = {session.session_id: session for session in event_sessions}
    if any(session_id not in known_sessions for session_id in requested_session_ids):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A selected session does not belong to this event.",
        )

    active_session_counts = get_session_registration_counts(db, event_id)
    selected_ids = set(requested_session_ids)
    selection_detail = []
    session_total = Decimal("0.00")
    for session in event_sessions:
        settings = session_settings.get(str(session.session_id), {})
        is_optional = bool(settings.get("is_optional", False))
        registration_open = settings.get("registration_open", True)
        is_selected = session.session_id in selected_ids

        if not registration_open:
            if is_selected:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Registration is closed for session '{session.session_name}'.",
                )
            continue

        if not is_optional:
            is_selected = True
        if not is_selected:
            continue

        capacity = settings.get("capacity")
        if capacity is not None and active_session_counts.get(session.session_id, 0) >= int(capacity):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Session '{session.session_name}' is full.",
            )

        try:
            price = Decimal(str(settings.get("price", "0.00")))
        except (InvalidOperation, TypeError, ValueError):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Configured price for '{session.session_name}' is invalid.",
            ) from None
        if not price.is_finite() or price < 0 or price > Decimal("99999999.99") or price.as_tuple().exponent < -2:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Configured price for '{session.session_name}' is invalid.",
            )

        session_total += price
        selection_detail.append({
            "session_id": session.session_id,
            "session_name": session.session_name,
            "description": session.description,
            "start_datetime": session.start_datetime.isoformat(),
            "end_datetime": session.end_datetime.isoformat(),
            "venue_name": settings.get("venue_name") or event.venue_name,
            "price": format(price.quantize(Decimal("0.01")), ".2f"),
            "is_optional": is_optional,
        })

    base_amount = Decimal(str(event.price)) if event.is_paid else Decimal("0.00")
    total_amount = base_amount + session_total
    if total_amount > Decimal("99999999.99"):
        raise HTTPException(status_code=400, detail="Registration total is too high.")
    session_detail = {
        "event_id": event_id,
        "sessions": selection_detail,
        "base_event_amount": format(base_amount, ".2f"),
        "session_total": format(session_total, ".2f"),
        "total_amount": format(total_amount, ".2f"),
    }

    registration_status = (
        "PENDING_PAYMENT" if total_amount > Decimal("0.00") else "CONFIRMED"
    )

    # --------------------------------------------------------
    # 11. Create Registration
    # --------------------------------------------------------

    registration = Registration(
            event_id=event.event_id,
            participant_id=current_user.user_id,
            registration_number=generate_registration_number(),
            status=registration_status,
            total_amount=total_amount
        )
    db.add(registration)

    # Generate / assign registration_id
    db.flush()
    db.add(
        Notification(
            user_id=current_user.user_id,
            event_id=event.event_id,
            title=(
                "Registration confirmed"
                if registration.status == "CONFIRMED"
                else "Complete your event registration"
            ),
            message=(
                f"Your registration for {event.title} is confirmed."
                if registration.status == "CONFIRMED"
                else f"Your registration for {event.title} is waiting for payment."
            ),
            notification_type=(
                "REGISTRATION_CONFIRMED"
                if registration.status == "CONFIRMED"
                else "REGISTRATION_PENDING_PAYMENT"
            ),
        )
    )
    db.add(
        Notification(
            user_id=event.organizer_id,
            event_id=event.event_id,
            title=(
                "New attendee registration"
                if registration.status == "CONFIRMED"
                else "Registration awaiting payment"
            ),
            message=(
                f"{current_user.full_name} registered for {event.title}."
                if registration.status == "CONFIRMED"
                else (
                    f"{current_user.full_name} started registering for "
                    f"{event.title} and is waiting for payment."
                )
            ),
            notification_type="ORGANIZER_REGISTRATION",
        )
    )

    if registration.status == "CONFIRMED":
        attendance_enabled = (
            db.query(EventAttendanceSettings)
            .filter(
                EventAttendanceSettings.event_id == event.event_id,
                EventAttendanceSettings.enabled.is_(True),
            )
            .first()
        )
        if attendance_enabled:
            issue_ticket(db, registration)

    if has_seat_offer:
        waitlist_entry.registration_id = registration.registration_id
        resequence_waitlist(db, event_id)

    # --------------------------------------------------------
    # 12. Save Custom Field Values
    # --------------------------------------------------------

    for field in custom_fields:

        value = field_values.get(
            str(field.field_id)
        )

        if value is not None:

            registration_field_value = (
                RegistrationFieldValue(

                    registration_id=(
                        registration.registration_id
                    ),

                    field_id=field.field_id,

                    field_value=str(value)
                )
            )

            db.add(
                registration_field_value
            )

    # --------------------------------------------------------
    # 13. Commit Transaction
    # --------------------------------------------------------

    try:
        save_registration_sessions(registration.registration_id, session_detail)
        log_activity(
            db,
            user_id=current_user.user_id,
            event_id=event.event_id,
            action="CREATE",
            entity_type="REGISTRATION",
            entity_id=registration.registration_id,
            description=f"Registered for '{event.title}'.",
            request=request,
        )
        db.commit()

        db.refresh(registration)

    except (SQLAlchemyError, OSError, ValueError) as exc:

        db.rollback()
        try:
            delete_registration_sessions(registration.registration_id)
        except (OSError, ValueError):
            logger.exception(
                "Could not remove session details for rolled-back registration %s.",
                registration.registration_id,
            )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create registration"
        ) from exc

    # --------------------------------------------------------
    # 14. Response
    # --------------------------------------------------------

    return {

        "message":
            "Registration created successfully",

        "registration_id":
            registration.registration_id,

        "registration_number":
            registration.registration_number,

        "event_id":
            registration.event_id,

        "participant_id":
            registration.participant_id,

        "status":
            registration.status,

        "total_amount":
            str(registration.total_amount),

        "sessions":
            session_detail
    }

# ============================================================
# GET MY REGISTRATION
# ============================================================

@router.get("/event/{event_id}/my")
def get_my_registration(
    event_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != "ATTENDEE":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only attendees can view registrations"
        )

    registration = (
        db.query(Registration)
        .filter(
            Registration.event_id == event_id,
            Registration.participant_id == current_user.user_id,
           
        )
        .order_by(
            Registration.registration_id.desc()
        )
        .first()
    )

    if not registration:
        return {
            "registered": False
        }

    return {
        "registered": True,
        "registration_id": registration.registration_id,
        "registration_number": registration.registration_number,
        "event_id": registration.event_id,
        "participant_id": registration.participant_id,
        "status": registration.status,
        "total_amount": str(registration.total_amount),
        "sessions": get_registration_sessions(registration.registration_id),
        "cancelled_at": registration.cancelled_at,
    }


@router.get("/{registration_id}/sessions")
def get_my_registration_sessions(
    registration_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "ATTENDEE":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only attendees can view registration details.",
        )

    registration = (
        db.query(Registration)
        .filter(
            Registration.registration_id == registration_id,
            Registration.participant_id == current_user.user_id,
        )
        .first()
    )
    if not registration:
        raise HTTPException(status_code=404, detail="Registration not found.")
    return {
        "registration_id": registration_id,
        "sessions": get_registration_sessions(registration_id),
    }


# ============================================================
# GET EVENT FOOD MENU
# ============================================================

@router.get("/event/{event_id}/food-menu")
def get_event_food_menu(
    event_id: int,
    db: Session = Depends(get_db)
):
    # --------------------------------------------------------
    # 1. Find published event
    # --------------------------------------------------------

    event = (
        db.query(Event)
        .filter(
            Event.event_id == event_id,
            Event.status == "PUBLISHED"
        )
        .first()
    )

    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    # --------------------------------------------------------
    # 2. Get food items
    # --------------------------------------------------------

    food_items = (
        db.query(EventFoodMenu)
        .filter(
            EventFoodMenu.event_id == event_id
        )
        .order_by(
            EventFoodMenu.food_category.asc(),
            EventFoodMenu.item_name.asc()
        )
        .all()
    )

    # --------------------------------------------------------
    # 3. Return food menu
    # --------------------------------------------------------

    return {
        "event_id": event_id,

        "food_menu": [
            {
                "menu_id": food.menu_id,
                "item_name": food.item_name,
                "food_category": food.food_category,
                "description": food.description,
                "is_vegetarian": food.is_vegetarian,
                "price": str(food.price)
            }
            for food in food_items
        ]
    }
