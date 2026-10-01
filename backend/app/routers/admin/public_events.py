# app/routers/public_events.py

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.database import get_db
from app.models.events import Event
from app.models.categories import Category
from app.schemas.admin.admin_event import EventResponse, EventListResponse

router = APIRouter(
    prefix="/api/events",
    tags=["Public Events"],
)


@router.get(
    "/featured",
    response_model=list[EventListResponse],
)
def get_featured_events(
    limit: int = 6,
    db: Session = Depends(get_db),
):
    """
    Get active/published featured events for public viewing on the user side.
    """
    events = (
        db.query(
            Event,
            Category.name.label("category_name"),
        )
        .join(
            Category,
            Event.category_id == Category.category_id,
        )
        .filter(
            Event.status == "PUBLISHED",  # Only fetch published events
            Category.is_active == True,
        )
        .order_by(
            Event.created_at.desc()
        )
        .limit(limit)
        .all()
    )

    return [
        {
            "event_id": event.event_id,
            "organizer_id": event.organizer_id,
            "category_id": event.category_id,
            "category_name": category_name,
            "title": event.title,
            "description": event.description,
            "event_type": event.event_type,
            "banner_url": event.banner_url,
            "start_datetime": event.start_datetime,
            "end_datetime": event.end_datetime,
            "venue_name": event.venue_name,
            "address": event.address,
            "latitude": event.latitude,
            "longitude": event.longitude,
            "capacity": event.capacity,
            "registration_deadline": event.registration_deadline,
            "price": event.price,
            "currency": event.currency,
            "is_paid": event.is_paid,
            "status": event.status,
        }
        for event, category_name in events
    ]


@router.get(
    "/{event_id}",
    response_model=EventResponse,
)
def get_public_event_details(
    event_id: int,
    db: Session = Depends(get_db),
):
    """
    Get full details for a single published event for public users.
    """
    event = (
        db.query(Event)
        .filter(
            Event.event_id == event_id,
            Event.status == "PUBLISHED",
        )
        .first()
    )

    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found or unavailable.",
        )

    return event