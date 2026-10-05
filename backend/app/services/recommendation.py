from datetime import datetime, timezone
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.models.events import Event
from app.models.categories import Category
from app.models.user_interests import UserInterest

OPEN_STATUSES = ("PUBLISHED", "REGISTRATION_OPEN")


def recommend_events(db: Session, user_id: int, limit: int = 6):
    now = datetime.now(timezone.utc)

    interest_ids = set(db.scalars(
        select(UserInterest.category_id).where(UserInterest.user_id == user_id)
    ))

    rows = db.execute(
        select(Event, Category.name)
        .join(Category, Category.category_id == Event.category_id)
        .where(
            func.upper(Event.status).in_(OPEN_STATUSES),
            Event.start_datetime > now,
        )
    ).all()

    results = []
    for ev, cat_name in rows:
        # if the user chose interests, only show events from those categories
        if interest_ids and ev.category_id not in interest_ids:
            continue

        score, reasons = 0.0, []

        if ev.category_id in interest_ids:
            score += 50
            reasons.append("Matches your interests")

        start = ev.start_datetime
        if start.tzinfo is None:
            start = start.replace(tzinfo=timezone.utc)
        if (start - now).days <= 7:
            score += 10
            reasons.append("Happening soon")

        if not reasons:
            reasons.append("Upcoming event")

        results.append((score, start, ev, cat_name, reasons))

    results.sort(key=lambda r: (-r[0], r[1]))

    return [{
        "event_id": ev.event_id,
        "title": ev.title,
        "banner_url": ev.banner_url,
        "start_datetime": ev.start_datetime,
        "venue_name": ev.venue_name,
        "address": ev.address,
        "category_name": cat_name,
        "is_paid": ev.is_paid,
        "currency": ev.currency,
        "price": ev.price,
        "score": round(score, 1),
        "reasons": reasons,
    } for score, _, ev, cat_name, reasons in results[:limit]]