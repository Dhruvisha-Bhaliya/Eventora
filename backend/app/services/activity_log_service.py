from datetime import datetime
import re
import time

from fastapi import Request
from sqlalchemy.orm import Session

from app.models.activity_logs import ActivityLog
from app.models.users import User


def get_request_ip(request: Request | None) -> str | None:
    if request is None or request.client is None:
        return None
    return request.client.host


def get_request_metadata(request: Request | None) -> dict:
    if request is None:
        return {}

    user_agent = request.headers.get("user-agent", "").strip()
    browser_name = "Unknown browser"
    browser_version = None

    browser_patterns = (
        ("Edge", r"(?:Edg|Edge)/(\d+(?:\.\d+)*)"),
        ("Opera", r"(?:OPR|Opera)/(\d+(?:\.\d+)*)"),
        ("Chrome", r"Chrome/(\d+(?:\.\d+)*)"),
        ("Firefox", r"Firefox/(\d+(?:\.\d+)*)"),
        ("Safari", r"Version/(\d+(?:\.\d+)*)"),
    )
    for name, pattern in browser_patterns:
        match = re.search(pattern, user_agent, re.IGNORECASE)
        if match:
            browser_name = name
            browser_version = match.group(1)
            break

    if "Android" in user_agent:
        operating_system = "Android"
        device_type = "Mobile"
    elif "iPhone" in user_agent or "iPad" in user_agent:
        operating_system = "iOS"
        device_type = "Tablet" if "iPad" in user_agent else "Mobile"
    elif "Windows" in user_agent:
        operating_system = "Windows"
        device_type = "Desktop"
    elif "Macintosh" in user_agent:
        operating_system = "macOS"
        device_type = "Desktop"
    elif "Linux" in user_agent:
        operating_system = "Linux"
        device_type = "Desktop"
    else:
        operating_system = "Unknown"
        device_type = "Unknown"

    started_at = getattr(request.state, "activity_started_at", None)
    duration_ms = (
        max(0, round((time.perf_counter() - started_at) * 1000))
        if started_at is not None
        else None
    )

    return {
        "browser_name": browser_name,
        "browser_version": browser_version,
        "operating_system": operating_system,
        "device_type": device_type,
        "user_agent": user_agent or None,
        "duration_ms": duration_ms,
    }


def log_activity(
    db: Session,
    *,
    user_id: int,
    action: str,
    entity_type: str,
    entity_id: int | None = None,
    event_id: int | None = None,
    description: str | None = None,
    ip_address: str | None = None,
    request: Request | None = None,
) -> ActivityLog:
    metadata = get_request_metadata(request)
    activity_log = ActivityLog(
        user_id=user_id,
        event_id=event_id,
        action=action,
        entity_type=entity_type,
        entity_id=entity_id,
        description=description,
        ip_address=ip_address or get_request_ip(request),
        request_metadata=metadata or None,
        duration_ms=metadata.get("duration_ms"),
    )
    db.add(activity_log)
    return activity_log


def get_activity_logs(
    db: Session,
    *,
    user_id: int | None,
    page: int,
    page_size: int,
    action: str | None = None,
    entity_type: str | None = None,
    event_id: int | None = None,
    start_date: datetime | None = None,
    end_date: datetime | None = None,
) -> tuple[list[dict], int]:
    query = db.query(ActivityLog, User).join(
        User,
        User.user_id == ActivityLog.user_id,
    )
    if user_id is not None:
        query = query.filter(ActivityLog.user_id == user_id)

    if action:
        query = query.filter(ActivityLog.action == action.upper())
    if entity_type:
        query = query.filter(
            ActivityLog.entity_type == entity_type.upper()
        )
    if event_id is not None:
        query = query.filter(ActivityLog.event_id == event_id)
    if start_date is not None:
        query = query.filter(ActivityLog.created_at >= start_date)
    if end_date is not None:
        query = query.filter(ActivityLog.created_at <= end_date)

    total = query.count()
    items = (
        query.order_by(ActivityLog.created_at.desc(), ActivityLog.log_id.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    return [
        {
            "log_id": log.log_id,
            "user_id": log.user_id,
            "user_name": actor.full_name,
            "user_email": actor.email,
            "user_role": actor.role,
            "event_id": log.event_id,
            "action": log.action,
            "entity_type": log.entity_type,
            "entity_id": log.entity_id,
            "description": log.description,
            "ip_address": log.ip_address,
            "request_metadata": log.request_metadata or {},
            "duration_ms": log.duration_ms,
            "created_at": log.created_at,
        }
        for log, actor in items
    ], total

