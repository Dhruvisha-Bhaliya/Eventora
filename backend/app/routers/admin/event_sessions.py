from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field

from app.database import get_db
from app.models.event_sessions import EventSession
from app.models.events import Event
from app.models.users import User
from app.routers.auth import get_current_user
from app.models.session_speaker import SessionSpeaker
from app.models.speaker import Speaker


router = APIRouter(
    prefix="/event-sessions",
    tags=["Event Sessions"],
)


# =========================================================
# Helpers
# =========================================================

def check_organizer(current_user: User):
    """Only organizers can create, view one, update or delete sessions."""
    if current_user.role != "ORGANIZER":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only organizers can manage event sessions.",
        )

class SessionSpeakerAssignment(BaseModel):
    speaker_id: int
    speaker_role: str = "SPEAKER"
    display_order: int = Field(default=1, ge=1)


class SessionSpeakersPayload(BaseModel):
    speakers: list[SessionSpeakerAssignment]

def serialize_session(session: EventSession, full: bool = False):
    data = {
        "session_id": session.session_id,
        "event_id": session.session_event_id,
        "session_name": session.session_name,
        "description": session.description,
        "start_datetime": session.start_datetime,
        "end_datetime": session.end_datetime,
        "display_order": session.display_order,
    }

    if full:
        data["created_at"] = session.created_at
        data["updated_at"] = session.updated_at

    return data


def get_owned_event_or_404(db: Session, event_id: int, current_user: User, message: str):
    event = db.query(Event).filter(Event.event_id == event_id).first()

    if not event:
        raise HTTPException(status_code=404, detail="Event not found.")

    if event.organizer_id != current_user.user_id:
        raise HTTPException(status_code=403, detail=message)

    return event


def validate_session_values(
    session_name: str,
    start_datetime: datetime,
    end_datetime: datetime,
    event: Event,
):
    if not session_name.strip():
        raise HTTPException(
            status_code=400,
            detail="Session name cannot be empty.",
        )

    if end_datetime <= start_datetime:
        raise HTTPException(
            status_code=400,
            detail="End datetime must be after start datetime.",
        )

    if start_datetime < event.start_datetime:
        raise HTTPException(
            status_code=400,
            detail="Session cannot start before the event starts.",
        )

    if end_datetime > event.end_datetime:
        raise HTTPException(
            status_code=400,
            detail="Session cannot end after the event ends.",
        )


def next_display_order(db: Session, event_id: int) -> int:
    """Highest display order of the event + 1 (1 for the first session)."""
    last_order = (
        db.query(func.max(EventSession.display_order))
        .filter(EventSession.session_event_id == event_id)
        .scalar()
    )

    return (last_order or 0) + 1


def check_display_order_free(
    db: Session,
    event_id: int,
    display_order: int,
    exclude_session_id: int | None = None,
):
    if display_order < 1:
        raise HTTPException(
            status_code=400,
            detail="Display order must be at least 1.",
        )

    query = db.query(EventSession).filter(
        EventSession.session_event_id == event_id,
        EventSession.display_order == display_order,
    )

    if exclude_session_id is not None:
        query = query.filter(EventSession.session_id != exclude_session_id)

    if query.first():
        raise HTTPException(
            status_code=400,
            detail=(
                f"Display order {display_order} is already used for this event. "
                f"The next free number is {next_display_order(db, event_id)}."
            ),
        )


# =========================================================
# GET - Get all sessions of an event
# Organizers can view their own event sessions.
# Attendees can view sessions for published events.
# =========================================================

@router.get("/event/{event_id}")
def get_event_sessions(
    event_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    event = db.query(Event).filter(Event.event_id == event_id).first()

    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found.",
        )

    if current_user.role == "ATTENDEE":
        if event.status != "PUBLISHED":
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Event not found.",
            )

    elif current_user.role == "ORGANIZER":
        if event.organizer_id != current_user.user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You are not allowed to view sessions for this event.",
            )

    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not allowed to view event sessions.",
        )

    # Time order first, so several sessions on one day appear in sequence.
    sessions = (
        db.query(EventSession)
        .filter(EventSession.session_event_id == event_id)
        .order_by(
            EventSession.start_datetime.asc(),
            EventSession.display_order.asc(),
        )
        .all()
    )

    return [serialize_session(session, full=True) for session in sessions]


# =========================================================
# POST - Create new session
# display_order is optional: when it is not sent, the next
# free number is used automatically.
# =========================================================

@router.post("/", status_code=status.HTTP_201_CREATED)
def create_event_session(
    event_id: int,
    session_name: str,
    start_datetime: datetime,
    end_datetime: datetime,
    description: str | None = None,
    display_order: int | None = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    check_organizer(current_user)

    event = get_owned_event_or_404(
        db,
        event_id,
        current_user,
        "You are not allowed to modify this event.",
    )

    validate_session_values(session_name, start_datetime, end_datetime, event)

    if display_order is None:
        display_order = next_display_order(db, event_id)
    else:
        check_display_order_free(db, event_id, display_order)

    new_session = EventSession(
        session_event_id=event_id,
        session_name=session_name.strip(),
        description=description.strip() if description else None,
        start_datetime=start_datetime,
        end_datetime=end_datetime,
        display_order=display_order,
    )

    db.add(new_session)
    db.commit()
    db.refresh(new_session)

    return {
        "message": "Event session created successfully.",
        "session": serialize_session(new_session),
    }


# =========================================================
# GET - Get one session
# =========================================================

@router.get("/{session_id}")
def get_event_session(
    session_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    check_organizer(current_user)

    session = (
        db.query(EventSession)
        .filter(EventSession.session_id == session_id)
        .first()
    )

    if not session:
        raise HTTPException(status_code=404, detail="Event session not found.")

    get_owned_event_or_404(
        db,
        session.session_event_id,
        current_user,
        "You are not allowed to view this session.",
    )

    return serialize_session(session, full=True)


# =========================================================
# PUT - Update session
# =========================================================

@router.put("/{session_id}")
def update_event_session(
    session_id: int,
    session_name: str,
    start_datetime: datetime,
    end_datetime: datetime,
    description: str | None = None,
    display_order: int | None = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    check_organizer(current_user)

    session = (
        db.query(EventSession)
        .filter(EventSession.session_id == session_id)
        .first()
    )

    if not session:
        raise HTTPException(status_code=404, detail="Event session not found.")

    event = get_owned_event_or_404(
        db,
        session.session_event_id,
        current_user,
        "You are not allowed to modify this session.",
    )

    validate_session_values(session_name, start_datetime, end_datetime, event)

    # Keep the current order when none is sent.
    if display_order is None:
        display_order = session.display_order

    check_display_order_free(
        db,
        session.session_event_id,
        display_order,
        exclude_session_id=session_id,
    )

    session.session_name = session_name.strip()
    session.description = description.strip() if description else None
    session.start_datetime = start_datetime
    session.end_datetime = end_datetime
    session.display_order = display_order

    db.commit()
    db.refresh(session)

    return {
        "message": "Event session updated successfully.",
        "session": serialize_session(session),
    }


# =========================================================
# DELETE - Delete session
# =========================================================

@router.delete("/{session_id}")
def delete_event_session(
    session_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    check_organizer(current_user)

    session = (
        db.query(EventSession)
        .filter(EventSession.session_id == session_id)
        .first()
    )

    if not session:
        raise HTTPException(status_code=404, detail="Event session not found.")

    get_owned_event_or_404(
        db,
        session.session_event_id,
        current_user,
        "You are not allowed to delete this session.",
    )

    db.delete(session)
    db.commit()

    return {
        "message": "Event session deleted successfully."
    }


# =========================================================
# GET - Get speakers assigned to a session
# =========================================================

@router.get("/{session_id}/speakers")
def get_session_speakers(
    session_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    check_organizer(current_user)

    session = (
        db.query(EventSession)
        .filter(EventSession.session_id == session_id)
        .first()
    )

    if not session:
        raise HTTPException(
            status_code=404,
            detail="Event session not found.",
        )

    event = (
        db.query(Event)
        .filter(Event.event_id == session.session_event_id)
        .first()
    )

    if not event or event.organizer_id != current_user.user_id:
        raise HTTPException(
            status_code=403,
            detail="You cannot manage this session.",
        )

    rows = (
        db.query(SessionSpeaker, Speaker)
        .join(
            Speaker,
            Speaker.speaker_id == SessionSpeaker.speaker_id,
        )
        .filter(SessionSpeaker.session_id == session_id)
        .order_by(SessionSpeaker.display_order.asc())
        .all()
    )

    return [
        {
            "session_id": assignment.session_id,
            "speaker_id": speaker.speaker_id,
            "full_name": speaker.full_name,
            "speaker_role": assignment.speaker_role,
            "display_order": assignment.display_order,
        }
        for assignment, speaker in rows
    ]


# =========================================================
# PUT - Save speakers assigned to a session
# =========================================================

@router.put("/{session_id}/speakers")
def save_session_speakers(
    session_id: int,
    payload: SessionSpeakersPayload,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    check_organizer(current_user)

    session = (
        db.query(EventSession)
        .filter(EventSession.session_id == session_id)
        .first()
    )

    if not session:
        raise HTTPException(
            status_code=404,
            detail="Event session not found.",
        )

    event = (
        db.query(Event)
        .filter(Event.event_id == session.session_event_id)
        .first()
    )

    if not event or event.organizer_id != current_user.user_id:
        raise HTTPException(
            status_code=403,
            detail="You cannot manage this session.",
        )

    allowed_roles = {
        "SPEAKER", "HOST", "MENTOR",
        "JUDGE", "PANELIST", "GUEST",
    }

    speaker_ids = [
        item.speaker_id for item in payload.speakers
    ]

    if len(speaker_ids) != len(set(speaker_ids)):
        raise HTTPException(
            status_code=400,
            detail="Duplicate speaker assignment.",
        )

    for item in payload.speakers:
        if item.speaker_role not in allowed_roles:
            raise HTTPException(
                status_code=400,
                detail="Invalid speaker role.",
            )

        speaker = (
            db.query(Speaker)
            .filter(Speaker.speaker_id == item.speaker_id)
            .first()
        )

        if not speaker:
            raise HTTPException(
                status_code=404,
                detail=f"Speaker {item.speaker_id} not found.",
            )

    try:
        db.query(SessionSpeaker).filter(
            SessionSpeaker.session_id == session_id
        ).delete(synchronize_session=False)

        for item in payload.speakers:
            db.add(
                SessionSpeaker(
                    session_id=session_id,
                    speaker_id=item.speaker_id,
                    speaker_role=item.speaker_role,
                    display_order=item.display_order,
                )
            )

        db.commit()

    except Exception:
        db.rollback()
        raise

    return {
        "message": "Session speakers saved successfully.",
        "session_id": session_id,
        "count": len(payload.speakers),
    }