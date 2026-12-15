from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.contact_messages import ContactMessage
from app.models.users import User
from app.routers.auth import get_current_user
from app.services.activity_log_service import get_request_ip, log_activity


router = APIRouter(prefix="/contact", tags=["Contact"])


class ContactMessageCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    subject: str = Field(min_length=3, max_length=200)
    message: str = Field(min_length=10, max_length=5000)


class ContactMessageStatusUpdate(BaseModel):
    status: Literal["NEW", "IN_PROGRESS", "RESOLVED"]


class ContactStatusLookup(BaseModel):
    contact_message_id: int = Field(gt=0)
    email: EmailStr


def serialize_contact_message(contact_message: ContactMessage) -> dict:
    return {
        "contact_message_id": contact_message.contact_message_id,
        "name": contact_message.name,
        "email": contact_message.email,
        "subject": contact_message.subject,
        "message": contact_message.message,
        "status": contact_message.status,
        "created_at": contact_message.created_at,
    }


@router.post("/", status_code=status.HTTP_201_CREATED)
def create_contact_message(
    payload: ContactMessageCreate,
    db: Session = Depends(get_db),
):
    name = payload.name.strip()
    email = str(payload.email).strip().lower()
    subject = payload.subject.strip()
    message = payload.message.strip()

    if not name or not subject or len(message) < 10:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Please provide valid name, subject, and message values.",
        )

    contact_message = ContactMessage(
        name=name,
        email=email,
        subject=subject,
        message=message,
    )
    db.add(contact_message)
    db.commit()
    db.refresh(contact_message)

    return {
        "message": "Your message has been sent successfully.",
        "contact_message_id": contact_message.contact_message_id,
    }


@router.get("/admin")
def get_contact_messages(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "ORGANIZER":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only organizers can view contact messages.",
        )

    messages = (
        db.query(ContactMessage)
        .order_by(
            ContactMessage.created_at.desc(),
            ContactMessage.contact_message_id.desc(),
        )
        .all()
    )
    return [serialize_contact_message(message) for message in messages]


@router.patch("/admin/{contact_message_id}/status")
def update_contact_message_status(
    contact_message_id: int,
    payload: ContactMessageStatusUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "ORGANIZER":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only organizers can update contact messages.",
        )

    contact_message = (
        db.query(ContactMessage)
        .filter(ContactMessage.contact_message_id == contact_message_id)
        .first()
    )
    if contact_message is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Contact message not found.",
        )

    contact_message.status = payload.status
    log_activity(
        db,
        user_id=current_user.user_id,
        action="UPDATE",
        entity_type="CONTACT_MESSAGE",
        entity_id=contact_message.contact_message_id,
        description=f"Changed contact message status to {payload.status}.",
        request=request,
    )
    db.commit()
    db.refresh(contact_message)

    return {
        "message": "Contact message status updated.",
        "contact_message": serialize_contact_message(contact_message),
    }


@router.post("/status")
def lookup_contact_status(
    payload: ContactStatusLookup,
    db: Session = Depends(get_db),
):
    contact_message = (
        db.query(ContactMessage)
        .filter(
            ContactMessage.contact_message_id == payload.contact_message_id,
            ContactMessage.email == str(payload.email).strip().lower(),
        )
        .first()
    )
    if contact_message is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No contact message matches this reference ID and email.",
        )

    return {
        "contact_message_id": contact_message.contact_message_id,
        "subject": contact_message.subject,
        "status": contact_message.status,
        "created_at": contact_message.created_at,
    }
