import logging
import uuid
from datetime import datetime, timedelta, timezone
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel
from sqlalchemy import delete
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.attendance import Attendance
from app.models.event_attendance_cutoffs import EventAttendanceCutoff
from app.models.event_check_in_codes import EventCheckInCode
from app.models.event_attendance_settings import EventAttendanceSettings
from app.models.events import Event
from app.models.registrations import Registration
from app.models.tickets import Ticket
from app.models.users import User
from app.models.notifications import Notification
from app.routers.auth import get_current_user
from app.services.activity_log_service import get_request_ip, log_activity


router = APIRouter(prefix="/attendance", tags=["Attendance"])
logger = logging.getLogger(__name__)
CHECK_IN_CODE_TTL_SECONDS = 90
CHECK_IN_CODE_REFRESH_SECONDS = 45


class AttendanceSettingUpdate(BaseModel):
    enabled: bool


class AttendanceCutoffUpdate(BaseModel):
    opens_at: datetime | None
    closes_at: datetime | None


def require_organizer(current_user: User) -> None:
    if current_user.role != "ORGANIZER":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only organizers can manage attendance",
        )


def get_owned_event(
    event_id: int,
    current_user: User,
    db: Session,
) -> Event:
    require_organizer(current_user)

    event = (
        db.query(Event)
        .filter(
            Event.event_id == event_id,
            Event.organizer_id == current_user.user_id,
        )
        .first()
    )
    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found",
        )
    return event


def get_attendance_window(event: Event, db: Session) -> tuple[datetime, datetime]:
    cutoff_setting = (
        db.query(EventAttendanceCutoff)
        .filter(EventAttendanceCutoff.event_id == event.event_id)
        .first()
    )
    opens = (
        cutoff_setting.check_in_opens_at
        if cutoff_setting is not None and cutoff_setting.check_in_opens_at is not None
        else event.start_datetime
    )
    cutoff = (
        cutoff_setting.check_in_closes_at
        if cutoff_setting is not None
        else event.end_datetime
    )
    if opens.tzinfo is None:
        opens = opens.replace(tzinfo=timezone.utc)
    else:
        opens = opens.astimezone(timezone.utc)
    if cutoff.tzinfo is None:
        cutoff = cutoff.replace(tzinfo=timezone.utc)
    else:
        cutoff = cutoff.astimezone(timezone.utc)
    return opens, cutoff


def get_attendance_cutoff(event: Event, db: Session) -> datetime:
    return get_attendance_window(event, db)[1]


def require_check_in_open(event: Event, db: Session) -> datetime:
    setting = (
        db.query(EventAttendanceSettings)
        .filter(EventAttendanceSettings.event_id == event.event_id)
        .first()
    )
    if setting is None or not setting.enabled:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Attendance is not enabled for this event",
        )

    opens, cutoff = get_attendance_window(event, db)
    now = datetime.now(timezone.utc)
    if now < opens:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Check-in opens at {opens.isoformat()}",
        )
    if now >= cutoff:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Check-in closed at {cutoff.isoformat()}",
        )
    return cutoff



def record_check_in(
    ticket: Ticket,
    registration: Registration,
    current_user: User,
    db: Session,
    request: Request | None = None,
) -> Attendance:
    existing = (
        db.query(Attendance)
        .filter(Attendance.ticket_id == ticket.ticket_id)
        .first()
    )
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This attendee has already checked in",
        )

    attendance = Attendance(
        ticket_id=ticket.ticket_id,
        event_id=registration.event_id,
        participant_id=registration.participant_id,
        checked_in_by=current_user.user_id,
        status="CHECKED_IN",
    )
    db.add(attendance)
    event = db.query(Event).filter(Event.event_id == registration.event_id).first()
    db.add(
        Notification(
            user_id=registration.participant_id,
            event_id=registration.event_id,
            title="You’re checked in",
            message=(
                f"Your attendance for {event.title} has been recorded."
                if event
                else "Your event attendance has been recorded."
            ),
            notification_type="ATTENDANCE_CHECKED_IN",
        )
    )
    db.flush()
    log_activity(
        db,
        user_id=current_user.user_id,
        event_id=registration.event_id,
        action="CHECK_IN",
        entity_type="ATTENDANCE",
        entity_id=attendance.attendance_id,
        description="Recorded event attendance.",
        request=request,
    )

    try:
        db.commit()
        db.refresh(attendance)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This attendee has already checked in",
        )
    except SQLAlchemyError as exc:
        db.rollback()
        logger.exception("Failed to save event attendance")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to record attendance",
        ) from exc

    return attendance


def attendance_result(
    attendance: Attendance,
    ticket: Ticket,
    registration: Registration,
    participant: User,
) -> dict:
    return {
        "message": f"{participant.full_name} checked in successfully",
        "attendance_id": attendance.attendance_id,
        "event_id": attendance.event_id,
        "participant_id": attendance.participant_id,
        "participant_name": participant.full_name,
        "registration_id": registration.registration_id,
        "ticket_id": ticket.ticket_id,
        "ticket_number": ticket.ticket_number,
        "status": attendance.status,
        "checked_in_at": attendance.checked_in_at,
    }


@router.get("/events")
def list_attendance_events(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    require_organizer(current_user)

    events = (
        db.query(Event)
        .filter(Event.organizer_id == current_user.user_id)
        .order_by(Event.start_datetime.desc())
        .all()
    )
    settings = {
        setting.event_id: setting.enabled
        for setting in db.query(EventAttendanceSettings)
        .filter(
            EventAttendanceSettings.event_id.in_(
                [event.event_id for event in events]
            )
        )
        .all()
    } if events else {}

    now = datetime.now(timezone.utc)
    windows = {
        event.event_id: get_attendance_window(event, db)
        for event in events
    }

    return [
        {
            "event_id": event.event_id,
            "title": event.title,
            "event_type": event.event_type,
            "start_datetime": event.start_datetime,
            "end_datetime": event.end_datetime,
            "status": event.status,
            "attendance_enabled": settings.get(event.event_id, False),
            "attendance_opens_at": windows[event.event_id][0],
            "attendance_closes_at": windows[event.event_id][1],
            "check_in_open": (
                settings.get(event.event_id, False)
                and windows[event.event_id][0] <= now < windows[event.event_id][1]
            ),
        }
        for event in events
    ]


@router.patch("/events/{event_id}/settings")
def update_attendance_settings(
    event_id: int,
    body: AttendanceSettingUpdate,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    event = get_owned_event(event_id, current_user, db)
    setting = (
        db.query(EventAttendanceSettings)
        .filter(EventAttendanceSettings.event_id == event.event_id)
        .first()
    )

    if setting is None:
        setting = EventAttendanceSettings(
            event_id=event.event_id,
            enabled=body.enabled,
        )
        db.add(setting)
    else:
        setting.enabled = body.enabled

    if not body.enabled:
        db.query(EventCheckInCode).filter(
            EventCheckInCode.event_id == event.event_id
        ).delete(synchronize_session=False)

    if body.enabled:
        registrations = (
            db.query(Registration)
            .filter(
                Registration.event_id == event.event_id,
                Registration.status == "CONFIRMED",
            )
            .all()
        )
        existing_registration_ids = {
            row[0]
            for row in db.query(Ticket.registration_id)
            .filter(
                Ticket.registration_id.in_(
                    [registration.registration_id for registration in registrations]
                )
            )
            .all()
        } if registrations else set()

        for registration in registrations:
            if registration.registration_id in existing_registration_ids:
                continue
            db.add(
                Ticket(
                    registration_id=registration.registration_id,
                    ticket_number=f"EVT-{uuid.uuid4().hex[:12].upper()}",
                    qr_token=uuid.uuid4(),
                    status="ACTIVE",
                )
            )

    try:
        log_activity(
            db,
            user_id=current_user.user_id,
            event_id=event.event_id,
            action="UPDATE",
            entity_type="ATTENDANCE_SETTINGS",
            entity_id=event.event_id,
            description=(
                f"{'Enabled' if body.enabled else 'Disabled'} attendance "
                f"for '{event.title}'."
            ),
            request=request,
        )
        db.commit()
    except SQLAlchemyError as exc:
        db.rollback()
        logger.exception("Failed to update attendance settings")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update attendance settings",
        ) from exc

    return {
        "event_id": event.event_id,
        "attendance_enabled": setting.enabled,
        "attendance_opens_at": get_attendance_window(event, db)[0],
        "attendance_closes_at": get_attendance_window(event, db)[1],
        "check_in_open": (
            setting.enabled
            and get_attendance_window(event, db)[0] <= datetime.now(timezone.utc)
            < get_attendance_window(event, db)[1]
        ),
    }


@router.patch("/events/{event_id}/check-in-cutoff")
def update_attendance_cutoff(
    event_id: int,
    body: AttendanceCutoffUpdate,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    event = get_owned_event(event_id, current_user, db)

    cutoff_setting = (
        db.query(EventAttendanceCutoff)
        .filter(EventAttendanceCutoff.event_id == event.event_id)
        .first()
    )

    if body.opens_at is None and body.closes_at is None:
        if cutoff_setting is not None:
            db.delete(cutoff_setting)
        opens, cutoff = get_attendance_window(event, db)
    else:
        current_opens, current_closes = get_attendance_window(event, db)
        opens_at_utc = (
            body.opens_at.replace(tzinfo=timezone.utc)
            if body.opens_at is not None and body.opens_at.tzinfo is None
            else body.opens_at.astimezone(timezone.utc)
            if body.opens_at is not None
            else current_opens
        )
        closes_at_utc = (
            body.closes_at.replace(tzinfo=timezone.utc)
            if body.closes_at is not None and body.closes_at.tzinfo is None
            else body.closes_at.astimezone(timezone.utc)
            if body.closes_at is not None
            else current_closes
        )
        if closes_at_utc <= opens_at_utc:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Check-in closing time must be after the check-in opening time",
            )

        if cutoff_setting is None:
            cutoff_setting = EventAttendanceCutoff(
                event_id=event.event_id,
                check_in_opens_at=opens_at_utc,
                check_in_closes_at=closes_at_utc,
            )
            db.add(cutoff_setting)
        else:
            cutoff_setting.check_in_opens_at = opens_at_utc
            cutoff_setting.check_in_closes_at = closes_at_utc
        opens, cutoff = opens_at_utc, closes_at_utc

    try:
        log_activity(
            db,
            user_id=current_user.user_id,
            event_id=event.event_id,
            action="UPDATE",
            entity_type="ATTENDANCE_CUTOFF",
            entity_id=event.event_id,
            description=f"Updated check-in window for '{event.title}'.",
            request=request,
        )
        db.commit()
    except SQLAlchemyError as exc:
        db.rollback()
        logger.exception("Failed to update attendance window")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update attendance window",
        ) from exc

    opens = opens.replace(tzinfo=timezone.utc) if opens.tzinfo is None else opens
    cutoff = cutoff.replace(tzinfo=timezone.utc) if cutoff.tzinfo is None else cutoff
    setting = (
        db.query(EventAttendanceSettings)
        .filter(EventAttendanceSettings.event_id == event.event_id)
        .first()
    )
    attendance_enabled = bool(setting and setting.enabled)
    return {
        "event_id": event.event_id,
        "check_in_opens_at": opens,
        "check_in_closes_at": cutoff,
        "check_in_open": (
            attendance_enabled
            and opens <= datetime.now(timezone.utc) < cutoff
        ),
    }


@router.post("/events/{event_id}/check-in-code")
def create_event_check_in_code(
    event_id: int,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    event = get_owned_event(event_id, current_user, db)
    cutoff = require_check_in_open(event, db)

    now = datetime.now(timezone.utc)
    db.execute(
        delete(EventCheckInCode).where(
            EventCheckInCode.event_id == event.event_id,
            EventCheckInCode.expires_at <= now,
        )
    )
    token = uuid.uuid4().hex
    seconds_to_cutoff = max(1, int((cutoff - now).total_seconds()))
    refresh_in_seconds = min(
        CHECK_IN_CODE_REFRESH_SECONDS,
        seconds_to_cutoff,
    )
    expires_at = min(
        now + timedelta(seconds=CHECK_IN_CODE_TTL_SECONDS),
        cutoff,
    )
    check_in_code = EventCheckInCode(
        event_id=event.event_id,
        token=token,
        expires_at=expires_at,
    )
    db.add(check_in_code)

    try:
        db.flush()
        log_activity(
            db,
            user_id=current_user.user_id,
            event_id=event.event_id,
            action="CREATE",
            entity_type="CHECK_IN_CODE",
            entity_id=check_in_code.code_id,
            description=f"Generated check-in code for '{event.title}'.",
            request=request,
        )
        db.commit()
    except SQLAlchemyError as exc:
        db.rollback()
        logger.exception("Failed to generate an event check-in QR code")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate event check-in code",
        ) from exc

    return {
        "event_id": event.event_id,
        "qr_payload": f"EVENTORA:CHECKIN:{token}",
        "expires_at": expires_at,
        "valid_for_seconds": CHECK_IN_CODE_TTL_SECONDS,
        "refresh_in_seconds": refresh_in_seconds,
    }


@router.get("/events/{event_id}")
def get_event_attendance(
    event_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    event = get_owned_event(event_id, current_user, db)
    setting = (
        db.query(EventAttendanceSettings)
        .filter(EventAttendanceSettings.event_id == event.event_id)
        .first()
    )
    opens_at, closes_at = get_attendance_window(event, db)
    attendance_enabled = bool(setting and setting.enabled)

    rows = (
        db.query(Registration, User, Ticket, Attendance)
        .join(User, User.user_id == Registration.participant_id)
        .outerjoin(Ticket, Ticket.registration_id == Registration.registration_id)
        .outerjoin(Attendance, Attendance.ticket_id == Ticket.ticket_id)
        .filter(
            Registration.event_id == event.event_id,
            Registration.status == "CONFIRMED",
        )
        .order_by(Registration.registered_at.desc())
        .all()
    )

    attendees = []
    checked_in = []
    for registration, participant, ticket, attendance in rows:
        attendee = {
            "registration_id": registration.registration_id,
            "registration_number": registration.registration_number,
            "participant_id": participant.user_id,
            "full_name": participant.full_name,
            "email": participant.email,
            "ticket_id": ticket.ticket_id if ticket else None,
            "ticket_number": ticket.ticket_number if ticket else None,
            "attendance_status": attendance.status if attendance else "NOT_CHECKED_IN",
            "checked_in_at": attendance.checked_in_at if attendance else None,
        }
        attendees.append(attendee)
        if attendance is not None:
            checked_in.append(attendee)

    checked_in.sort(
        key=lambda attendee: attendee["checked_in_at"],
        reverse=True,
    )
    total_registered = len(attendees)
    total_checked_in = len(checked_in)

    return {
        "event": {
            "event_id": event.event_id,
            "title": event.title,
            "event_type": event.event_type,
            "start_datetime": event.start_datetime,
            "status": event.status,
            "attendance_enabled": attendance_enabled,
            "attendance_opens_at": opens_at,
            "attendance_closes_at": closes_at,
            "check_in_open": (
                attendance_enabled
                and opens_at <= datetime.now(timezone.utc) < closes_at
            ),
        },
        "summary": {
            "total_registered": total_registered,
            "checked_in": total_checked_in,
            "not_checked_in": total_registered - total_checked_in,
            "attendance_rate": (
                round(total_checked_in * 100 / total_registered, 1)
                if total_registered
                else 0
            ),
        },
        "attendees": attendees,
        "recent_check_ins": checked_in[:8],
    }


@router.get("/my-events")
def get_my_attendance_events(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "ATTENDEE":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only attendees can view their attendance events",
        )

    rows = (
        db.query(Registration, Event, EventAttendanceSettings, Ticket, Attendance)
        .join(Event, Event.event_id == Registration.event_id)
        .outerjoin(
            EventAttendanceSettings,
            EventAttendanceSettings.event_id == Event.event_id,
        )
        .outerjoin(Ticket, Ticket.registration_id == Registration.registration_id)
        .outerjoin(Attendance, Attendance.ticket_id == Ticket.ticket_id)
        .filter(
            Registration.participant_id == current_user.user_id,
            Registration.status == "CONFIRMED",
        )
        .order_by(Event.start_datetime.desc())
        .all()
    )

    windows = {
        event.event_id: get_attendance_window(event, db)
        for _, event, _, _, _ in rows
    }
    now = datetime.now(timezone.utc)

    return [
        {
            "event_id": event.event_id,
            "registration_id": registration.registration_id,
            "title": event.title,
            "start_datetime": event.start_datetime,
            "attendance_opens_at": windows[event.event_id][0],
            "attendance_closes_at": windows[event.event_id][1],
            "attendance_enabled": bool(settings and settings.enabled),
            "check_in_open": (
                bool(settings and settings.enabled)
                and windows[event.event_id][0] <= now < windows[event.event_id][1]
            ),
            "checked_in": attendance is not None,
            "checked_in_at": attendance.checked_in_at if attendance else None,
        }
        for registration, event, settings, ticket, attendance in rows
    ]


@router.post("/self-check-in")
def self_check_in(
    token: str,
    event_id: int,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "ATTENDEE":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only attendees can check themselves in",
        )

    now = datetime.now(timezone.utc)
    check_in_code = (
        db.query(EventCheckInCode)
        .filter(
            EventCheckInCode.token == token,
            EventCheckInCode.event_id == event_id,
        )
        .first()
    )
    if check_in_code is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This check-in QR code is invalid or belongs to another event",
        )

    expires_at = check_in_code.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at <= now:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This check-in QR code has expired. Scan the current event code.",
        )

    event = (
        db.query(Event)
        .filter(Event.event_id == event_id)
        .first()
    )
    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found",
        )
    require_check_in_open(event, db)

    registration = (
        db.query(Registration)
        .filter(
            Registration.event_id == event.event_id,
            Registration.participant_id == current_user.user_id,
            Registration.status == "CONFIRMED",
        )
        .order_by(Registration.registration_id.desc())
        .first()
    )
    if registration is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="A confirmed registration for this event is required to check in",
        )

    ticket = (
        db.query(Ticket)
        .filter(Ticket.registration_id == registration.registration_id)
        .first()
    )
    if ticket is None:
        ticket = Ticket(
            registration_id=registration.registration_id,
            ticket_number=f"EVT-{uuid.uuid4().hex[:12].upper()}",
            qr_token=uuid.uuid4(),
            status="ACTIVE",
        )
        db.add(ticket)
        db.flush()
    elif ticket.status != "ACTIVE":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Your ticket is not active",
        )

    attendance = record_check_in(
        ticket,
        registration,
        current_user,
        db,
        request,
    )
    result = attendance_result(attendance, ticket, registration, current_user)
    result["event_title"] = event.title
    result["scanned_qr_type"] = "EVENT_CHECK_IN"
    return result


@router.post("/self-check-in-ticket")
def self_check_in_with_ticket(
    qr_token: str,
    event_id: int,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "ATTENDEE":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only attendees can check themselves in",
        )

    try:
        ticket_token = UUID(qr_token)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This Eventora ticket QR is invalid",
        ) from exc

    event = (
        db.query(Event)
        .filter(Event.event_id == event_id)
        .first()
    )
    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found",
        )
    require_check_in_open(event, db)

    ticket = (
        db.query(Ticket)
        .filter(Ticket.qr_token == ticket_token)
        .first()
    )
    if ticket is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Eventora ticket QR was not found",
        )
    if ticket.status != "ACTIVE":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This ticket is not active",
        )

    registration = (
        db.query(Registration)
        .filter(
            Registration.registration_id == ticket.registration_id,
            Registration.event_id == event.event_id,
            Registration.participant_id == current_user.user_id,
            Registration.status == "CONFIRMED",
        )
        .first()
    )
    if registration is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This ticket is not for your confirmed registration to this event",
        )

    attendance = record_check_in(
        ticket,
        registration,
        current_user,
        db,
        request,
    )
    result = attendance_result(attendance, ticket, registration, current_user)
    result["event_title"] = event.title
    result["scanned_qr_type"] = "EVENTORA_TICKET"
    return result


@router.post("/events/{event_id}/registrations/{registration_id}/check-in")
def check_in_from_roster(
    event_id: int,
    registration_id: int,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    event = get_owned_event(event_id, current_user, db)
    require_check_in_open(event, db)
    registration = (
        db.query(Registration)
        .filter(
            Registration.registration_id == registration_id,
            Registration.event_id == event.event_id,
        )
        .first()
    )
    if registration is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Registration not found for this event",
        )
    if registration.status != "CONFIRMED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only confirmed registrations can be checked in",
        )

    participant = (
        db.query(User)
        .filter(User.user_id == registration.participant_id)
        .first()
    )
    if participant is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Attendee not found",
        )

    ticket = (
        db.query(Ticket)
        .filter(Ticket.registration_id == registration.registration_id)
        .first()
    )
    if ticket is None:
        ticket = Ticket(
            registration_id=registration.registration_id,
            ticket_number=f"EVT-{uuid.uuid4().hex[:12].upper()}",
            qr_token=uuid.uuid4(),
            status="ACTIVE",
        )
        db.add(ticket)
        db.flush()
    elif ticket.status == "CANCELLED":
        ticket.status = "ACTIVE"
        ticket.ticket_number = f"EVT-{uuid.uuid4().hex[:12].upper()}"
        ticket.qr_token = uuid.uuid4()
    elif ticket.status != "ACTIVE":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This attendee does not have an active ticket",
        )

    attendance = record_check_in(
        ticket,
        registration,
        current_user,
        db,
        request,
    )
    return attendance_result(attendance, ticket, registration, participant)
