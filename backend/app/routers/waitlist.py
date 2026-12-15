from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.events import Event
from app.models.notifications import Notification
from app.models.registrations import Registration
from app.models.users import User
from app.models.waitlist_entries import WaitlistEntry
from app.routers.auth import get_current_user
from app.services.waitlist_service import (
    active_waitlist_offer_count,
    expire_waitlist_offers,
    get_active_waitlist_entry,
    get_registration_count,
    promote_waitlist_if_seat_available,
    resequence_waitlist,
    serialize_waitlist_entry,
)
from app.services.activity_log_service import get_request_ip, log_activity

router = APIRouter(prefix="/waitlist", tags=["Waitlist"])


def require_attendee(user: User) -> None:
    if user.role != "ATTENDEE":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only attendees can manage waitlist entries.",
        )


@router.post("/events/{event_id}/join", status_code=status.HTTP_201_CREATED)
def join_waitlist(
    event_id: int,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    require_attendee(current_user)

    event = (
        db.query(Event)
        .filter(Event.event_id == event_id)
        .with_for_update()
        .first()
    )
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found.")
    if event.status != "PUBLISHED":
        raise HTTPException(status_code=400, detail="Event is not open for registration.")

    deadline = event.registration_deadline
    if deadline.tzinfo is None:
        deadline = deadline.replace(tzinfo=timezone.utc)
    if datetime.now(timezone.utc) >= deadline:
        raise HTTPException(status_code=400, detail="The registration deadline has passed.")

    expire_waitlist_offers(db, event_id)
    active_entry = get_active_waitlist_entry(db, event_id, current_user.user_id)
    if active_entry is not None:
        db.commit()
        db.refresh(active_entry)
        return serialize_waitlist_entry(active_entry, event)

    previous_entry = (
        db.query(WaitlistEntry)
        .filter(
            WaitlistEntry.event_id == event_id,
            WaitlistEntry.participant_id == current_user.user_id,
        )
        .with_for_update()
        .first()
    )

    existing_registration = (
        db.query(Registration)
        .filter(
            Registration.event_id == event_id,
            Registration.participant_id == current_user.user_id,
            Registration.status.in_(("CONFIRMED", "PENDING_PAYMENT")),
        )
        .first()
    )
    if existing_registration:
        raise HTTPException(status_code=409, detail="You are already registered for this event.")

    occupied = get_registration_count(db, event_id) + active_waitlist_offer_count(db, event_id)
    if occupied < event.capacity:
        raise HTTPException(status_code=409, detail="This event still has available seats.")

    position = (
        db.query(func.coalesce(func.max(WaitlistEntry.position), 0))
        .filter(
            WaitlistEntry.event_id == event_id,
            WaitlistEntry.status.in_(("WAITING", "PROMOTED")),
            WaitlistEntry.registration_id.is_(None),
        )
        .scalar()
        or 0
    ) + 1
    if previous_entry is None:
        entry = WaitlistEntry(
            event_id=event_id,
            participant_id=current_user.user_id,
            position=position,
            status="WAITING",
        )
    else:
        entry = previous_entry
        entry.position = position
        entry.status = "WAITING"
        entry.joined_at = datetime.now(timezone.utc)
        entry.promoted_at = None
        entry.registration_id = None
    db.add(entry)
    db.add(
        Notification(
            user_id=current_user.user_id,
            event_id=event_id,
            title="You joined the waitlist",
            message=f"You are number {position} on the waitlist for {event.title}.",
            notification_type="WAITLIST_JOINED",
        )
    )
    db.add(
        Notification(
            user_id=event.organizer_id,
            event_id=event_id,
            title="Attendee joined the waitlist",
            message=(
                f"{current_user.full_name} joined the waitlist for {event.title} "
                f"(position {position})."
            ),
            notification_type="ORGANIZER_WAITLIST_JOINED",
        )
    )
    log_activity(
        db,
        user_id=current_user.user_id,
        event_id=event_id,
        action="CREATE",
        entity_type="WAITLIST",
        entity_id=entry.waitlist_id,
        description=f"Joined waitlist for '{event.title}'.",
        request=request,
    )
    db.commit()
    db.refresh(entry)
    return serialize_waitlist_entry(entry, event)


@router.delete("/events/{event_id}")
@router.post("/events/{event_id}/leave")
def leave_waitlist(
    event_id: int,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    require_attendee(current_user)
    event = (
        db.query(Event)
        .filter(Event.event_id == event_id)
        .with_for_update()
        .first()
    )
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found.")

    entry = get_active_waitlist_entry(db, event_id, current_user.user_id)
    if entry is None:
        raise HTTPException(status_code=404, detail="Active waitlist entry not found.")

    was_offered = entry.status == "PROMOTED"
    entry.status = "CANCELLED"
    if was_offered:
        entry.promoted_at = None
    resequence_waitlist(db, event_id)
    if was_offered:
        promote_waitlist_if_seat_available(db, event)
    log_activity(
        db,
        user_id=current_user.user_id,
        event_id=event_id,
        action="DELETE",
        entity_type="WAITLIST",
        entity_id=entry.waitlist_id,
        description=f"Left waitlist for '{event.title}'.",
        request=request,
    )
    db.commit()
    return {"message": "You left the waitlist.", "event_id": event_id}


@router.get("/me")
def get_my_waitlist(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    require_attendee(current_user)
    entries = (
        db.query(WaitlistEntry, Event)
        .join(Event, Event.event_id == WaitlistEntry.event_id)
        .filter(
            WaitlistEntry.participant_id == current_user.user_id,
            WaitlistEntry.status.in_(("WAITING", "PROMOTED")),
            WaitlistEntry.registration_id.is_(None),
        )
        .order_by(WaitlistEntry.joined_at.desc())
        .all()
    )
    event_ids = {entry.event_id for entry, _ in entries}
    for event_id in sorted(event_ids):
        event = (
            db.query(Event)
            .filter(Event.event_id == event_id)
            .with_for_update()
            .first()
        )
        if event is not None:
            promote_waitlist_if_seat_available(db, event)
    db.commit()
    db.expire_all()
    entries = (
        db.query(WaitlistEntry, Event)
        .join(Event, Event.event_id == WaitlistEntry.event_id)
        .filter(
            WaitlistEntry.participant_id == current_user.user_id,
            WaitlistEntry.status.in_(("WAITING", "PROMOTED")),
            WaitlistEntry.registration_id.is_(None),
        )
        .order_by(WaitlistEntry.joined_at.desc())
        .all()
    )
    return [
        serialize_waitlist_entry(entry, event)
        for entry, event in entries
        if entry.status in ("WAITING", "PROMOTED")
        and entry.registration_id is None
    ]


@router.get("/me/events/{event_id}")
def get_my_event_waitlist(
    event_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    require_attendee(current_user)
    event = (
        db.query(Event)
        .filter(Event.event_id == event_id)
        .with_for_update()
        .first()
    )
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found.")
    promote_waitlist_if_seat_available(db, event)
    db.commit()
    entry = get_active_waitlist_entry(db, event_id, current_user.user_id)
    return serialize_waitlist_entry(entry, event) if entry else {"on_waitlist": False}


@router.get("/admin/events/{event_id}")
def get_event_waitlist(
    event_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "ORGANIZER":
        raise HTTPException(status_code=403, detail="Only organizers can view the waitlist.")
    event = (
        db.query(Event)
        .filter(
            Event.event_id == event_id,
            Event.organizer_id == current_user.user_id,
        )
        .with_for_update()
        .first()
    )
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found.")
    promote_waitlist_if_seat_available(db, event)
    db.commit()
    entries = (
        db.query(WaitlistEntry, User)
        .join(User, User.user_id == WaitlistEntry.participant_id)
        .filter(
            WaitlistEntry.event_id == event_id,
            WaitlistEntry.status.in_(("WAITING", "PROMOTED")),
            WaitlistEntry.registration_id.is_(None),
        )
        .order_by(WaitlistEntry.position, WaitlistEntry.joined_at)
        .all()
    )
    return [
        {
            **serialize_waitlist_entry(entry, event),
            "participant_name": user.full_name,
            "participant_email": user.email,
        }
        for entry, user in entries
    ]
