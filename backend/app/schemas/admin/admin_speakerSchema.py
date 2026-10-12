from datetime import datetime

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    HttpUrl,
)


class SpeakerCreate(BaseModel):
    full_name: str = Field(
        ...,
        min_length=2,
        max_length=150,
    )

    email: EmailStr | None = None

    phone: str | None = Field(
        default=None,
        max_length=20,
    )

    job_title: str | None = Field(
        default=None,
        max_length=150,
    )

    company_name: str | None = Field(
        default=None,
        max_length=200,
    )

    bio: str | None = None

    expertise: str | None = None

    profile_image_url: str | None = None

    linkedin_url: HttpUrl | None = None


class SpeakerUpdate(BaseModel):
    full_name: str | None = Field(
        default=None,
        min_length=2,
        max_length=150,
    )

    email: EmailStr | None = None

    phone: str | None = Field(
        default=None,
        max_length=20,
    )

    job_title: str | None = Field(
        default=None,
        max_length=150,
    )

    company_name: str | None = Field(
        default=None,
        max_length=200,
    )

    bio: str | None = None

    expertise: str | None = None

    profile_image_url: str | None = None

    linkedin_url: HttpUrl | None = None

    is_active: bool | None = None


class SpeakerResponse(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
    )

    speaker_id: int
    full_name: str
    email: str | None = None
    phone: str | None = None
    job_title: str | None = None
    company_name: str | None = None
    bio: str | None = None
    expertise: str | None = None
    profile_image_url: str | None = None
    linkedin_url: str | None = None
    is_active: bool
    created_at: datetime
    updated_at: datetime