from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional

from app.database import get_db
from app.models.events import Event
from app.models.support_requests import SupportRequest
from app.routers.auth import get_current_user
from app.models.notifications import Notification
from app.models.users import User
from sqlalchemy import or_


router = APIRouter(
    prefix="/api/support",
    tags=["Event Support"]
)


# -------------------------------
# SUPPORT REQUEST SCHEMA
# -------------------------------

class SupportRequestCreate(BaseModel):
    event_id: Optional[int] = None
    issue_type: str
    message: str

class SupportReply(BaseModel):
    admin_reply: str
    status: str = "RESOLVED"


# -------------------------------
# GET EVENTS FOR DROPDOWN
# -------------------------------

@router.get("/events")
def get_support_events(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    events = db.query(Event).order_by(Event.title.asc()).all()

    return [
        {
            "event_id": event.event_id,
            "title": event.title
        }
        for event in events
    ]

# -------------------------------
# CREATE SUPPORT REQUEST
# -------------------------------

@router.post("/requests")
def create_support_request(
    request: SupportRequestCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if not request.issue_type.strip():
        raise HTTPException(status_code=400, detail="Please select an issue type.")

    if not request.message.strip():
        raise HTTPException(status_code=400, detail="Please describe your issue.")

    new_request = SupportRequest(
        user_id=current_user.user_id,
        event_id=request.event_id,
        issue_type=request.issue_type.strip(),
        message=request.message.strip(),
        status="PENDING",
        admin_reply=None
    )

    db.add(new_request)
    db.flush()

    # Find organizers to notify
    if request.event_id is not None:
        event = db.query(Event).filter(
            Event.event_id == request.event_id
        ).first()

        if not event:
            db.rollback()
            raise HTTPException(status_code=404, detail="Selected event not found.")

        organizer_ids = [event.organizer_id]
    else:
        organizers = db.query(User).filter(
            User.role == "ORGANIZER"
        ).all()

        organizer_ids = [organizer.user_id for organizer in organizers]

    # Create notification for organizers
    for organizer_id in organizer_ids:
        db.add(Notification(
            user_id=organizer_id,
            event_id=request.event_id,
            title="New Support Request",
            message=f"A new support request has been submitted. Issue: {request.issue_type}",
            notification_type="SUPPORT_REQUEST"
        ))

    db.commit()
    db.refresh(new_request)

    return {
        "message": "Support request submitted successfully.",
        "support_id": new_request.support_id,
        "status": new_request.status
    }

# Get support requests for logged-in organizer
@router.get("/admin/requests")
def get_organizer_support_requests(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if current_user.role != "ORGANIZER":
        raise HTTPException(
            status_code=403,
            detail="Only organizers can view support requests."
        )

    requests = (
        db.query(SupportRequest)
        .outerjoin(Event, SupportRequest.event_id == Event.event_id)
        .filter(
            or_(
                Event.organizer_id == current_user.user_id,
                SupportRequest.event_id == None
            )
        )
        .order_by(SupportRequest.created_at.desc())
        .all()
    )

    result = []

    for item in requests:
        event = None

        if item.event_id:
            event = db.query(Event).filter(
                Event.event_id == item.event_id
            ).first()

        attendee = db.query(User).filter(
            User.user_id == item.user_id
        ).first()

        result.append({
            "support_id": item.support_id,
            "user_id": item.user_id,
            "attendee_name": getattr(attendee, "full_name", None) if attendee else None,
            "event_id": item.event_id,
            "event_name": event.title if event else "General Support",
            "issue_type": item.issue_type,
            "message": item.message,
            "status": item.status,
            "admin_reply": item.admin_reply,
            "created_at": item.created_at
        })

    return result


# Organizer replies to support request
@router.patch("/admin/requests/{support_id}/reply")
def reply_to_support_request(
    support_id: int,
    request: SupportReply,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if current_user.role != "ORGANIZER":
        raise HTTPException(
            status_code=403,
            detail="Only organizers can reply to support requests."
        )

    if not request.admin_reply.strip():
        raise HTTPException(
            status_code=400,
            detail="Reply cannot be empty."
        )

    if request.status not in ["IN_PROGRESS", "RESOLVED"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid support request status."
        )

    support_request = db.query(SupportRequest).filter(
        SupportRequest.support_id == support_id
    ).first()

    if not support_request:
        raise HTTPException(status_code=404, detail="Support request not found.")

    # Check that this request belongs to this organizer
    if support_request.event_id is not None:
        event = db.query(Event).filter(
            Event.event_id == support_request.event_id
        ).first()

        if not event or event.organizer_id != current_user.user_id:
            raise HTTPException(
                status_code=403,
                detail="You cannot reply to this support request."
            )

    support_request.admin_reply = request.admin_reply.strip()
    support_request.status = request.status

    # Notify attendee
    db.add(Notification(
        user_id=support_request.user_id,
        event_id=support_request.event_id,
        title="Support Request Updated",
        message=f"The organizer replied: {request.admin_reply.strip()}",
        notification_type="SUPPORT_REPLY"
    ))

    db.commit()

    return {
        "message": "Reply sent successfully.",
        "status": support_request.status
    }