from datetime import datetime
from math import ceil

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.users import User
from app.routers.auth import get_current_user
from app.schemas.admin.activity_log import (
    ActivityLogListResponse,
)
from app.services.activity_log_service import get_activity_logs


router = APIRouter(
    prefix="/api/admin/activity-logs",
    tags=["Admin Activity Logs"],
)


@router.get("", response_model=ActivityLogListResponse)
def list_activity_logs(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    action: str | None = Query(default=None, max_length=50),
    entity_type: str | None = Query(default=None, max_length=50),
    event_id: int | None = Query(default=None, ge=1),
    start_date: datetime | None = None,
    end_date: datetime | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if start_date and end_date and start_date > end_date:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="start_date must be before or equal to end_date.",
        )

    items, total = get_activity_logs(
        db,
        user_id=None if current_user.role == "ORGANIZER" else current_user.user_id,
        page=page,
        page_size=page_size,
        action=action,
        entity_type=entity_type,
        event_id=event_id,
        start_date=start_date,
        end_date=end_date,
    )

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "pages": ceil(total / page_size) if total else 0,
    }

