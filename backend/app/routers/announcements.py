from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.event_announcements import EventAnnouncement
from app.models.events import Event
from app.models.notifications import Notification
from app.models.registrations import Registration
from app.models.users import User
from app.routers.auth import get_current_user
from app.services.activity_log_service import get_request_ip, log_activity

router = APIRouter(prefix="/announcements", tags=["Event Announcements"])


class AnnouncementCreate(BaseModel):
    title: str = Field(min_length=3, max_length=150)
    message: str = Field(min_length=3, max_length=5000)


def serialize_announcement(announcement: EventAnnouncement) -> dict:
    return {
        "announcement_id": announcement.announcement_id,
        "event_id": announcement.event_id,
        "organizer_id": announcement.organizer_id,
        "title": announcement.title,
        "message": announcement.message,
        "created_at": announcement.created_at,
    }


def get_event_or_404(db: Session, event_id: int) -> Event:
    event = db.query(Event).filter(Event.event_id == event_id).first()
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found.")
    return event


def attendee_is_registered(db: Session, event_id: int, user_id: int) -> bool:
    return (
        db.query(Registration.registration_id)
        .filter(
            Registration.event_id == event_id,
            Registration.participant_id == user_id,
            Registration.status == "CONFIRMED",
        )
        .first()
        is not None
    )


@router.get("/events/{event_id}")
def get_event_announcements(
    event_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    event = get_event_or_404(db, event_id)
    if current_user.role == "ORGANIZER":
        if event.organizer_id != current_user.user_id:
            raise HTTPException(status_code=403, detail="This event is not yours.")
    elif current_user.role == "ATTENDEE":
        if not attendee_is_registered(db, event_id, current_user.user_id):
            raise HTTPException(
                status_code=403,
                detail="Only confirmed attendees can view event announcements.",
            )
    else:
        raise HTTPException(status_code=403, detail="Access denied.")

    announcements = (
        db.query(EventAnnouncement)
        .filter(EventAnnouncement.event_id == event_id)
        .order_by(
            EventAnnouncement.created_at.desc(),
            EventAnnouncement.announcement_id.desc(),
        )
        .all()
    )
    return {
        "event_id": event_id,
        "event_title": event.title,
        "announcements": [
            serialize_announcement(announcement)
            for announcement in announcements
        ],
    }


@router.post(
    "/events/{event_id}",
    status_code=status.HTTP_201_CREATED,
)
def create_event_announcement(
    event_id: int,
    payload: AnnouncementCreate,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "ORGANIZER":
        raise HTTPException(
            status_code=403,
            detail="Only organizers can publish event announcements.",
        )

    event = get_event_or_404(db, event_id)
    if event.organizer_id != current_user.user_id:
        raise HTTPException(status_code=403, detail="This event is not yours.")
    if event.status != "PUBLISHED":
        raise HTTPException(
            status_code=409,
            detail="Publish the event before sending attendee announcements.",
        )

    title = payload.title.strip()
    message = payload.message.strip()
    if len(title) < 3 or len(message) < 3:
        raise HTTPException(
            status_code=422,
            detail="Announcement title and message must contain at least 3 characters.",
        )

    announcement = EventAnnouncement(
        event_id=event_id,
        organizer_id=current_user.user_id,
        title=title,
        message=message,
    )
    db.add(announcement)
    db.flush()

    attendee_ids = [
        row[0]
        for row in (
            db.query(Registration.participant_id)
            .filter(
                Registration.event_id == event_id,
                Registration.status == "CONFIRMED",
            )
            .distinct()
            .all()
        )
    ]
    now = datetime.now(timezone.utc)
    db.add_all(
        [
            Notification(
                user_id=attendee_id,
                event_id=event_id,
                title=f"Event update: {title}",
                message=message,
                notification_type="EVENT_ANNOUNCEMENT",
                created_at=now,
            )
            for attendee_id in attendee_ids
        ]
    )
    log_activity(
        db,
        user_id=current_user.user_id,
        event_id=event.event_id,
        action="CREATE",
        entity_type="ANNOUNCEMENT",
        entity_id=announcement.announcement_id,
        description=f"Published announcement '{announcement.title}'.",
        request=request,
    )
    db.commit()
    db.refresh(announcement)

    return {
        **serialize_announcement(announcement),
        "recipient_count": len(attendee_ids),
    }
