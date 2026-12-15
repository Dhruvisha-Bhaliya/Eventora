from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class ActivityLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    log_id: int
    user_id: int
    user_name: str
    user_email: str
    user_role: str
    event_id: int | None = None
    action: str
    entity_type: str
    entity_id: int | None = None
    description: str | None = None
    ip_address: str | None = None
    request_metadata: dict = Field(default_factory=dict)
    duration_ms: int | None = None
    created_at: datetime


class ActivityLogListResponse(BaseModel):
    items: list[ActivityLogResponse]
    total: int
    page: int
    page_size: int
    pages: int

