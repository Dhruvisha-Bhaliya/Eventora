from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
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
# Helper: Check Organizer
# =========================================================

def check_organizer(current_user: User):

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

# =========================================================
# GET - Get all sessions of an event
# =========================================================

@router.get("/event/{event_id}")
def get_event_sessions(

    event_id: int,

    current_user: User = Depends(
        get_current_user
    ),

    db: Session = Depends(
        get_db
    ),
):

    check_organizer(current_user)

    # ---------------------------------------------------------
    # Find event
    # ---------------------------------------------------------

    event = (
        db.query(Event)
        .filter(
            Event.event_id == event_id
        )
        .first()
    )

    if not event:

        raise HTTPException(
            status_code=404,
            detail="Event not found.",
        )

    # ---------------------------------------------------------
    # Check event ownership
    # ---------------------------------------------------------

    if event.organizer_id != current_user.user_id:

        raise HTTPException(
            status_code=403,
            detail=(
                "You are not allowed to manage "
                "sessions for this event."
            ),
        )

    # ---------------------------------------------------------
    # Get sessions
    # ---------------------------------------------------------

    sessions = (
        db.query(EventSession)
        .filter(
            EventSession.session_event_id == event_id
        )
        .order_by(
            EventSession.display_order.asc()
        )
        .all()
    )

    # ---------------------------------------------------------
    # Return sessions
    # ---------------------------------------------------------

    return [

        {
            "session_id": session.session_id,

            "event_id": session.session_event_id,

            "session_name": session.session_name,

            "description": session.description,

            "start_datetime": session.start_datetime,

            "end_datetime": session.end_datetime,

            "display_order": session.display_order,

            "created_at": session.created_at,

            "updated_at": session.updated_at,
        }

        for session in sessions
    ]


# =========================================================
# POST - Create new session
# =========================================================

@router.post(
    "/",
    status_code=status.HTTP_201_CREATED
)
def create_event_session(

    event_id: int,

    session_name: str,

    start_datetime: datetime,

    end_datetime: datetime,

    description: str | None = None,

    display_order: int = 1,

    current_user: User = Depends(
        get_current_user
    ),

    db: Session = Depends(
        get_db
    ),
):

    check_organizer(current_user)

    # ---------------------------------------------------------
    # Find event
    # ---------------------------------------------------------

    event = (
        db.query(Event)
        .filter(
            Event.event_id == event_id
        )
        .first()
    )

    if not event:

        raise HTTPException(
            status_code=404,
            detail="Event not found.",
        )

    # ---------------------------------------------------------
    # Check ownership
    # ---------------------------------------------------------

    if event.organizer_id != current_user.user_id:

        raise HTTPException(
            status_code=403,
            detail="You are not allowed to modify this event.",
        )

    # ---------------------------------------------------------
    # Validate session name
    # ---------------------------------------------------------

    if not session_name.strip():

        raise HTTPException(
            status_code=400,
            detail="Session name cannot be empty.",
        )

    # ---------------------------------------------------------
    # Validate datetime
    # ---------------------------------------------------------

    if end_datetime <= start_datetime:

        raise HTTPException(
            status_code=400,
            detail="End datetime must be after start datetime.",
        )

    # ---------------------------------------------------------
    # Session cannot start before event
    # ---------------------------------------------------------

    if start_datetime < event.start_datetime:

        raise HTTPException(
            status_code=400,
            detail="Session cannot start before the event starts.",
        )

    # ---------------------------------------------------------
    # Session cannot end after event
    # ---------------------------------------------------------

    if end_datetime > event.end_datetime:

        raise HTTPException(
            status_code=400,
            detail="Session cannot end after the event ends.",
        )

    # ---------------------------------------------------------
    # Validate display order
    # ---------------------------------------------------------

    if display_order < 1:

        raise HTTPException(
            status_code=400,
            detail="Display order must be at least 1.",
        )

    # ---------------------------------------------------------
    # Check duplicate display order
    # ---------------------------------------------------------

    existing_order = (
        db.query(EventSession)
        .filter(
            EventSession.session_event_id == event_id,

            EventSession.display_order == display_order,
        )
        .first()
    )

    if existing_order:

        raise HTTPException(
            status_code=400,
            detail=(
                "This display order is already "
                "used for this event."
            ),
        )

    # ---------------------------------------------------------
    # Create session
    # ---------------------------------------------------------

    new_session = EventSession(

        session_event_id=event_id,

        session_name=session_name.strip(),

        description=(
            description.strip()
            if description
            else None
        ),

        start_datetime=start_datetime,

        end_datetime=end_datetime,

        display_order=display_order,
    )

    db.add(new_session)

    db.commit()

    db.refresh(new_session)

    # ---------------------------------------------------------
    # Response
    # ---------------------------------------------------------

    return {

        "message": "Event session created successfully.",

        "session": {

            "session_id":
                new_session.session_id,

            "event_id":
                new_session.session_event_id,

            "session_name":
                new_session.session_name,

            "description":
                new_session.description,

            "start_datetime":
                new_session.start_datetime,

            "end_datetime":
                new_session.end_datetime,

            "display_order":
                new_session.display_order,
        },
    }


# =========================================================
# GET - Get one session
# =========================================================

@router.get("/{session_id}")
def get_event_session(

    session_id: int,

    current_user: User = Depends(
        get_current_user
    ),

    db: Session = Depends(
        get_db
    ),
):

    check_organizer(current_user)

    # ---------------------------------------------------------
    # Find session
    # ---------------------------------------------------------

    session = (
        db.query(EventSession)
        .filter(
            EventSession.session_id == session_id
        )
        .first()
    )

    if not session:

        raise HTTPException(
            status_code=404,
            detail="Event session not found.",
        )

    # ---------------------------------------------------------
    # Find parent event
    # ---------------------------------------------------------

    event = (
        db.query(Event)
        .filter(
            Event.event_id ==
            session.session_event_id
        )
        .first()
    )

    if not event:

        raise HTTPException(
            status_code=404,
            detail="Event not found.",
        )

    # ---------------------------------------------------------
    # Check ownership
    # ---------------------------------------------------------

    if event.organizer_id != current_user.user_id:

        raise HTTPException(
            status_code=403,
            detail="You are not allowed to view this session.",
        )

    # ---------------------------------------------------------
    # Response
    # ---------------------------------------------------------

    return {

        "session_id":
            session.session_id,

        "event_id":
            session.session_event_id,

        "session_name":
            session.session_name,

        "description":
            session.description,

        "start_datetime":
            session.start_datetime,

        "end_datetime":
            session.end_datetime,

        "display_order":
            session.display_order,

        "created_at":
            session.created_at,

        "updated_at":
            session.updated_at,
    }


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

    display_order: int = 1,

    current_user: User = Depends(
        get_current_user
    ),

    db: Session = Depends(
        get_db
    ),
):

    check_organizer(current_user)

    # ---------------------------------------------------------
    # Find session
    # ---------------------------------------------------------

    session = (
        db.query(EventSession)
        .filter(
            EventSession.session_id == session_id
        )
        .first()
    )

    if not session:

        raise HTTPException(
            status_code=404,
            detail="Event session not found.",
        )

    # ---------------------------------------------------------
    # Find parent event
    # ---------------------------------------------------------

    event = (
        db.query(Event)
        .filter(
            Event.event_id ==
            session.session_event_id
        )
        .first()
    )

    if not event:

        raise HTTPException(
            status_code=404,
            detail="Event not found.",
        )

    # ---------------------------------------------------------
    # Check ownership
    # ---------------------------------------------------------

    if event.organizer_id != current_user.user_id:

        raise HTTPException(
            status_code=403,
            detail="You are not allowed to modify this session.",
        )

    # ---------------------------------------------------------
    # Validate session name
    # ---------------------------------------------------------

    if not session_name.strip():

        raise HTTPException(
            status_code=400,
            detail="Session name cannot be empty.",
        )

    # ---------------------------------------------------------
    # Validate datetime
    # ---------------------------------------------------------

    if end_datetime <= start_datetime:

        raise HTTPException(
            status_code=400,
            detail="End datetime must be after start datetime.",
        )

    # ---------------------------------------------------------
    # Validate against parent event
    # ---------------------------------------------------------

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

    # ---------------------------------------------------------
    # Validate display order
    # ---------------------------------------------------------

    if display_order < 1:

        raise HTTPException(
            status_code=400,
            detail="Display order must be at least 1.",
        )

    # ---------------------------------------------------------
    # Check duplicate order
    # ---------------------------------------------------------

    existing_order = (
        db.query(EventSession)
        .filter(

            EventSession.session_event_id ==
            session.session_event_id,

            EventSession.display_order ==
            display_order,

            EventSession.session_id !=
            session_id,
        )
        .first()
    )

    if existing_order:

        raise HTTPException(
            status_code=400,
            detail=(
                "This display order is already "
                "used for this event."
            ),
        )

    # ---------------------------------------------------------
    # Update
    # ---------------------------------------------------------

    session.session_name = session_name.strip()

    session.description = (
        description.strip()
        if description
        else None
    )

    session.start_datetime = start_datetime

    session.end_datetime = end_datetime

    session.display_order = display_order

    db.commit()

    db.refresh(session)

    # ---------------------------------------------------------
    # Response
    # ---------------------------------------------------------

    return {

        "message": "Event session updated successfully.",

        "session": {

            "session_id":
                session.session_id,

            "event_id":
                session.session_event_id,

            "session_name":
                session.session_name,

            "description":
                session.description,

            "start_datetime":
                session.start_datetime,

            "end_datetime":
                session.end_datetime,

            "display_order":
                session.display_order,
        },
    }


# =========================================================
# DELETE - Delete session
# =========================================================

@router.delete("/{session_id}")
def delete_event_session(

    session_id: int,

    current_user: User = Depends(
        get_current_user
    ),

    db: Session = Depends(
        get_db
    ),
):

    check_organizer(current_user)

    # ---------------------------------------------------------
    # Find session
    # ---------------------------------------------------------

    session = (
        db.query(EventSession)
        .filter(
            EventSession.session_id == session_id
        )
        .first()
    )

    if not session:

        raise HTTPException(
            status_code=404,
            detail="Event session not found.",
        )

    # ---------------------------------------------------------
    # Find parent event
    # ---------------------------------------------------------

    event = (
        db.query(Event)
        .filter(
            Event.event_id ==
            session.session_event_id
        )
        .first()
    )

    if not event:

        raise HTTPException(
            status_code=404,
            detail="Event not found.",
        )

    # ---------------------------------------------------------
    # Check ownership
    # ---------------------------------------------------------

    if event.organizer_id != current_user.user_id:

        raise HTTPException(
            status_code=403,
            detail="You are not allowed to delete this session.",
        )

    # ---------------------------------------------------------
    # Delete
    # ---------------------------------------------------------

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
        .filter(
            Event.event_id == session.session_event_id
        )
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
        .filter(
            Event.event_id == session.session_event_id
        )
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
            .filter(
                Speaker.speaker_id == item.speaker_id
            )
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