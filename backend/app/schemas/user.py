from enum import Enum

from pydantic import BaseModel, ConfigDict, EmailStr, Field


# User roles
class UserRole(str, Enum):
    ORGANIZER = "ORGANIZER"
    ATTENDEE = "ATTENDEE"


# Registration schema
class UserCreate(BaseModel):
    full_name: str = Field(
        ...,
        min_length=2,
        max_length=100
    )

    email: EmailStr

    password: str = Field(
        ...,
        min_length=8,
        max_length=128
    )

    phone: str | None = Field(
        default=None,
        max_length=15
    )

    role: UserRole


# Login schema
class UserLogin(BaseModel):
    email: EmailStr
    password: str


# Response schema
class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: int
    full_name: str
    email: EmailStr
    phone: str | None = None
    role: UserRole
    profile_image_url: str | None = None
    is_active: bool


# JWT token response
class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse