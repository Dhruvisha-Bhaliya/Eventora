from datetime import datetime, timedelta, timezone

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.events import Event
from app.models.notifications import Notification
from app.models.registrations import Registration
from app.models.waitlist_entries import WaitlistEntry

OFFER_DURATION = timedelta(hours=24)


def resequence_waitlist(db: Session, event_id: int) -> None:
    entries = (
        db.query(WaitlistEntry)
        .filter(
            WaitlistEntry.event_id == event_id,
            WaitlistEntry.status.in_(("WAITING", "PROMOTED")),
            WaitlistEntry.registration_id.is_(None),
        )
        .order_by(WaitlistEntry.position, WaitlistEntry.joined_at)
        .with_for_update()
        .all()
    )
    for position, entry in enumerate(entries, start=1):
        entry.position = position


def expire_waitlist_offers(db: Session, event_id: int) -> None:
    cutoff = datetime.now(timezone.utc) - OFFER_DURATION
    expired_count = db.query(WaitlistEntry).filter(
        WaitlistEntry.event_id == event_id,
        WaitlistEntry.status == "PROMOTED",
        WaitlistEntry.registration_id.is_(None),
        WaitlistEntry.promoted_at <= cutoff,
    ).update(
        {WaitlistEntry.status: "EXPIRED"},
        synchronize_session=False,
    )
    if expired_count:
        resequence_waitlist(db, event_id)


def active_waitlist_offer_count(db: Session, event_id: int) -> int:
    cutoff = datetime.now(timezone.utc) - OFFER_DURATION
    return (
        db.query(WaitlistEntry)
        .filter(
            WaitlistEntry.event_id == event_id,
            WaitlistEntry.status == "PROMOTED",
            WaitlistEntry.registration_id.is_(None),
            WaitlistEntry.promoted_at > cutoff,
        )
        .count()
    )


def promote_next_waitlist_entry(db: Session, event: Event) -> WaitlistEntry | None:
    expire_waitlist_offers(db, event.event_id)
    if active_waitlist_offer_count(db, event.event_id):
        return None

    now = datetime.now(timezone.utc)
    deadline = event.registration_deadline
    if deadline.tzinfo is None:
        deadline = deadline.replace(tzinfo=timezone.utc)
    if now >= deadline:
        return None

    entry = (
        db.query(WaitlistEntry)
        .filter(
            WaitlistEntry.event_id == event.event_id,
            WaitlistEntry.status == "WAITING",
        )
        .order_by(WaitlistEntry.position, WaitlistEntry.joined_at)
        .with_for_update()
        .first()
    )
    if entry is None:
        return None

    entry.status = "PROMOTED"
    entry.promoted_at = now
    db.add(
        Notification(
            user_id=entry.participant_id,
            event_id=event.event_id,
            title="A seat is available",
            message=(
                f"A seat is available for {event.title}. "
                "Register within 24 hours to claim it."
            ),
            notification_type="WAITLIST_OFFER",
        )
    )
    db.add(
        Notification(
            user_id=event.organizer_id,
            event_id=event.event_id,
            title="Waitlist seat offer sent",
            message=(
                f"A seat offer was sent to the next attendee on the "
                f"waitlist for {event.title}."
            ),
            notification_type="ORGANIZER_WAITLIST_OFFER",
        )
    )
    return entry


def promote_waitlist_if_seat_available(db: Session, event: Event) -> WaitlistEntry | None:
    expire_waitlist_offers(db, event.event_id)
    if get_registration_count(db, event.event_id) + active_waitlist_offer_count(
        db, event.event_id
    ) >= event.capacity:
        return None
    return promote_next_waitlist_entry(db, event)


def get_active_waitlist_entry(
    db: Session,
    event_id: int,
    participant_id: int,
) -> WaitlistEntry | None:
    return (
        db.query(WaitlistEntry)
        .filter(
            WaitlistEntry.event_id == event_id,
            WaitlistEntry.participant_id == participant_id,
            WaitlistEntry.status.in_(("WAITING", "PROMOTED")),
            WaitlistEntry.registration_id.is_(None),
        )
        .order_by(WaitlistEntry.waitlist_id.desc())
        .first()
    )


def get_registration_count(db: Session, event_id: int) -> int:
    return (
        db.query(func.count(Registration.registration_id))
        .filter(
            Registration.event_id == event_id,
            Registration.status.in_(("CONFIRMED", "PENDING_PAYMENT")),
        )
        .scalar()
        or 0
    )


def serialize_waitlist_entry(entry: WaitlistEntry, event: Event) -> dict:
    return {
        "waitlist_id": entry.waitlist_id,
        "event_id": entry.event_id,
        "event_title": event.title,
        "participant_id": entry.participant_id,
        "position": entry.position,
        "status": "OFFERED" if entry.status == "PROMOTED" else entry.status,
        "joined_at": entry.joined_at,
        "promoted_at": entry.promoted_at,
        "offer_expires_at": (
            entry.promoted_at + OFFER_DURATION
            if entry.status == "PROMOTED" and entry.promoted_at
            and entry.registration_id is None
            else None
        ),
    }
