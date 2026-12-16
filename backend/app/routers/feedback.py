
from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field

from app.database import get_db
from app.models.feedback import Feedback
from app.models.notifications import Notification
from app.models.events import Event
from app.models.registrations import Registration
from app.models.users import User
from app.routers.auth import get_current_user
from app.services.activity_log_service import get_request_ip, log_activity

router = APIRouter(
    prefix="/feedback",
    tags=["Feedback"]
)


class FeedbackCreate(BaseModel):
    event_id: int
    rating: int = Field(..., ge=1, le=5)
    review: str = Field(..., min_length=1, max_length=1000)


# Submit feedback
@router.post("/", status_code=status.HTTP_201_CREATED)
def create_feedback(
    feedback_data: FeedbackCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    user_id = current_user.user_id

    # Only attendees can submit feedback
    if current_user.role != "ATTENDEE":
        raise HTTPException(
            status_code=403,
            detail="Only attendees can submit feedback."
        )

    # Check event
    event = db.query(Event).filter(
        Event.event_id == feedback_data.event_id
    ).first()

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found."
        )

    # Check user registration
    registration = db.query(Registration).filter(
        Registration.event_id == feedback_data.event_id,
        Registration.participant_id == user_id
    ).first()

    if not registration:
        raise HTTPException(
            status_code=403,
            detail="You can only give feedback for events you registered for."
        )

    # Prevent duplicate feedback
    existing_feedback = db.query(Feedback).filter(
        Feedback.event_id == feedback_data.event_id,
        Feedback.participant_id == user_id
    ).first()

    if existing_feedback:
        raise HTTPException(
            status_code=400,
            detail="You have already submitted feedback for this event."
        )

    try:
        # Save feedback
        new_feedback = Feedback(
            event_id=feedback_data.event_id,
            participant_id=user_id,
            rating=feedback_data.rating,
            review=feedback_data.review.strip()
        )

        db.add(new_feedback)
        db.flush()

        # Notify event organizer
        if event.organizer_id:
            notification = Notification(
                user_id=event.organizer_id,
                event_id=event.event_id,
                title="New Event Feedback",
                message=(
                    f"{current_user.full_name} submitted "
                    f"{feedback_data.rating}/5 rating for "
                    f"{event.title}."
                ),
                notification_type="FEEDBACK",
                is_read=False
            )

            db.add(notification)

        log_activity(
            db,
            user_id=user_id,
            event_id=event.event_id,
            action="CREATE",
            entity_type="FEEDBACK",
            entity_id=new_feedback.feedback_id,
            description=f"Submitted feedback for '{event.title}'.",
            request=request,
        )
        db.commit()
        db.refresh(new_feedback)

        return {
            "message": "Feedback submitted successfully.",
            "feedback_id": new_feedback.feedback_id
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to submit feedback."
        )


# Get feedback submitted by logged-in attendee
@router.get("/my")
def get_my_feedback(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Feedback).filter(
        Feedback.participant_id == current_user.user_id
    ).all()


# Get feedback for logged-in organizer's events
@router.get("/admin")
def get_admin_feedback(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "ORGANIZER":
        raise HTTPException(
            status_code=403,
            detail="Only organizers can view event feedback."
        )

    feedback_list = (
        db.query(Feedback, Event, User)
        .join(Event, Feedback.event_id == Event.event_id)
        .join(User, Feedback.participant_id == User.user_id)
        .filter(Event.organizer_id == current_user.user_id)
        .order_by(Feedback.created_at.desc())
        .all()
    )

    return [
        {
            "feedback_id": feedback.feedback_id,
            "event_id": feedback.event_id,
            "event_title": event.title,
            "participant_id": feedback.participant_id,
            "participant_name": user.full_name,
            "participant_email": user.email,
            "rating": feedback.rating,
            "review": feedback.review,
            "created_at": feedback.created_at,
        }
        for feedback, event, user in feedback_list
    ]