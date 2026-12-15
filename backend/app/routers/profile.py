
from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.users import User
from app.routers.auth import get_current_user
from app.services.activity_log_service import get_request_ip, log_activity


router = APIRouter(
    prefix="/profile",
    tags=["Attendee Profile"],
)


class ProfileUpdate(BaseModel):
    full_name: str = Field(min_length=1, max_length=150)
    email: EmailStr
    phone: str | None = Field(default=None, max_length=20)


def profile_response(user: User):
    return {
        "user_id": user.user_id,
        "full_name": user.full_name,
        "email": user.email,
        "phone": user.phone,
        "role": user.role,
    }


@router.get("/me")
def get_my_profile(
    current_user: User = Depends(get_current_user),
):
    """Fetch the profile belonging to the authenticated user."""
    return profile_response(current_user)


@router.put("/me")
def update_my_profile(
    payload: ProfileUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update only the authenticated user's profile."""

    if current_user.role != "ATTENDEE":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only attendees can update their profile here.",
        )

    full_name = payload.full_name.strip()
    email = str(payload.email).strip().lower()
    phone = payload.phone.strip() if payload.phone else None

    if not full_name:
        raise HTTPException(
            status_code=422,
            detail="Full name is required.",
        )

    existing_user = (
        db.query(User)
        .filter(
            User.email == email,
            User.user_id != current_user.user_id,
        )
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="This email address is already registered.",
        )

    try:
        current_user.full_name = full_name
        current_user.email = email
        current_user.phone = phone
        log_activity(
            db,
            user_id=current_user.user_id,
            action="UPDATE",
            entity_type="PROFILE",
            entity_id=current_user.user_id,
            description="Updated profile details.",
            request=request,
        )

        db.commit()
        db.refresh(current_user)

        return {
            "message": "Profile updated successfully.",
            "profile": profile_response(current_user),
        }

    except Exception:
        db.rollback()
        raise
    