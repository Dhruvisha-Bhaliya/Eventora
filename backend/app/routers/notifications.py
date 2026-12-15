from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.event_views import EventView
from app.models.events import Event
from app.models.notifications import Notification
from app.models.registrations import Registration
from app.models.users import User
from app.routers.auth import get_current_user
from app.services.activity_log_service import get_request_ip, log_activity

router = APIRouter(prefix="/notifications", tags=["Notifications"])


def _serialize_notification(notification: Notification) -> dict:
    return {
        "notification_id": notification.notification_id,
        "event_id": notification.event_id,
        "title": notification.title,
        "message": notification.message,
        "notification_type": notification.notification_type,
        "is_read": notification.is_read,
        "created_at": notification.created_at,
    }


def _require_role(user: User, role: str) -> None:
    if user.role != role:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"This action is only available to {role.lower()}s.",
        )


def _create_deadline_reminders(db: Session, user_id: int) -> None:
    now = datetime.now(timezone.utc)
    viewed_events = (
        db.query(EventView, Event)
        .join(Event, Event.event_id == EventView.event_id)
        .filter(
            EventView.user_id == user_id,
            EventView.view_count >= 2,
            Event.status == "PUBLISHED",
        )
        .with_for_update()
        .all()
    )

    for event_view, event in viewed_events:
        deadline = event.registration_deadline
        if deadline.tzinfo is None:
            deadline = deadline.replace(tzinfo=timezone.utc)
        remaining = deadline - now
        if remaining <= timedelta(0):
            continue

        registration = (
            db.query(Registration.registration_id)
            .filter(
                Registration.event_id == event.event_id,
                Registration.participant_id == user_id,
                Registration.status.in_(("CONFIRMED", "PENDING_PAYMENT")),
            )
            .first()
        )
        if registration:
            continue

        reminders = (
            (
                timedelta(hours=6),
                "DEADLINE_6H",
                "Registration closes in 6 hours",
                "reminder_6h_sent",
            ),
            (
                timedelta(hours=1),
                "DEADLINE_1H",
                "Registration closes in 1 hour",
                "reminder_1h_sent",
            ),
        )
        for window, notification_type, title, sent_field in reminders:
            if remaining <= window and not getattr(event_view, sent_field):
                db.add(
                    Notification(
                        user_id=user_id,
                        event_id=event.event_id,
                        title=f"{title}: {event.title}",
                        message=(
                            f"Registration for {event.title} closes "
                            f"at {deadline.isoformat()}. Register before the deadline."
                        ),
                        notification_type=notification_type,
                    )
                )
                setattr(event_view, sent_field, True)


@router.get("")
def get_notifications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role == "ATTENDEE":
        _create_deadline_reminders(db, current_user.user_id)
    db.commit()
    notifications = (
        db.query(Notification)
        .filter(Notification.user_id == current_user.user_id)
        .order_by(Notification.created_at.desc(), Notification.notification_id.desc())
        .all()
    )
    return {
        "notifications": [
            _serialize_notification(notification) for notification in notifications
        ],
        "unread_count": sum(not notification.is_read for notification in notifications),
    }


@router.post("/events/{event_id}/view", status_code=status.HTTP_204_NO_CONTENT)
def track_event_view(
    event_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _require_role(current_user, "ATTENDEE")
    event = (
        db.query(Event)
        .filter(Event.event_id == event_id, Event.status == "PUBLISHED")
        .first()
    )
    if event is None:
        raise HTTPException(status_code=404, detail="Published event not found.")

    deadline = event.registration_deadline
    if deadline.tzinfo is None:
        deadline = deadline.replace(tzinfo=timezone.utc)
    if datetime.now(timezone.utc) >= deadline:
        return

    registered = (
        db.query(Registration.registration_id)
        .filter(
            Registration.event_id == event_id,
            Registration.participant_id == current_user.user_id,
            Registration.status.in_(("CONFIRMED", "PENDING_PAYMENT")),
        )
        .first()
    )
    if registered:
        return

    event_view = (
        db.query(EventView)
        .filter(
            EventView.event_id == event_id,
            EventView.user_id == current_user.user_id,
        )
        .with_for_update()
        .first()
    )
    if event_view is None:
        event_view = EventView(event_id=event_id, user_id=current_user.user_id)
        db.add(event_view)
    else:
        event_view.view_count += 1
        event_view.last_viewed_at = datetime.now(timezone.utc)
    db.commit()


@router.patch("/{notification_id}/read")
def mark_notification_read(
    notification_id: int,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    notification = (
        db.query(Notification)
        .filter(
            Notification.notification_id == notification_id,
            Notification.user_id == current_user.user_id,
        )
        .first()
    )
    if notification is None:
        raise HTTPException(status_code=404, detail="Notification not found.")
    notification.is_read = True
    log_activity(
        db,
        user_id=current_user.user_id,
        action="UPDATE",
        entity_type="NOTIFICATION",
        entity_id=notification.notification_id,
        description="Marked notification as read.",
        request=request,
    )
    db.commit()
    return _serialize_notification(notification)


@router.patch("/read-all")
def mark_all_notifications_read(
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    (
        db.query(Notification)
        .filter(
            Notification.user_id == current_user.user_id,
            Notification.is_read.is_(False),
        )
        .update({Notification.is_read: True}, synchronize_session=False)
    )
    log_activity(
        db,
        user_id=current_user.user_id,
        action="UPDATE",
        entity_type="NOTIFICATION",
        description="Marked all notifications as read.",
        request=request,
    )
    db.commit()
    return {"message": "All notifications marked as read."}


@router.delete("/{notification_id}")
def delete_notification(
    notification_id: int,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    notification = (
        db.query(Notification)
        .filter(
            Notification.notification_id == notification_id,
            Notification.user_id == current_user.user_id,
        )
        .first()
    )
    if notification is None:
        raise HTTPException(status_code=404, detail="Notification not found.")
    log_activity(
        db,
        user_id=current_user.user_id,
        action="DELETE",
        entity_type="NOTIFICATION",
        entity_id=notification.notification_id,
        description="Deleted notification.",
        request=request,
    )
    db.delete(notification)
    db.commit()
    return {"message": "Notification deleted."}
