from datetime import datetime, timezone
from decimal import Decimal
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db

from app.models.events import Event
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
import uuid

def generate_registration_number():
    return f"EVR-{uuid.uuid4().hex[:8].upper()}"

router = APIRouter(
    prefix="/registrations",
    tags=["Event Registrations"]
)

#------#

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

    capabilities = get_event_capabilities(
        event.event_type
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

    for session in event_sessions:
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
def create_registration(
    event_id: int,
    field_values: dict[str, str] | None = None,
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

    # --------------------------------------------------------
    # 4. Check Registration Deadline
    # --------------------------------------------------------

    now = datetime.now(timezone.utc)

    deadline = event.registration_deadline

    if deadline.tzinfo is None:

        deadline = deadline.replace(
            tzinfo=timezone.utc
        )

    if deadline <= now:

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Registration deadline has passed"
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

    if registered_count >= event.capacity:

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

    # --------------------------------------------------------
    # 10. Determine Registration Status
    # --------------------------------------------------------

    if event.is_paid:

        registration_status = "PENDING_PAYMENT"

        total_amount = event.price

    else:

        registration_status = "CONFIRMED"

        total_amount = Decimal("0.00")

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

        db.commit()

        db.refresh(registration)

    except Exception:

        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create registration"
        )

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
            str(registration.total_amount)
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
        "cancelled_at": registration.cancelled_at,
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

