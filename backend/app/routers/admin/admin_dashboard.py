from collections import defaultdict
from datetime import datetime, timezone, timedelta
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.events import Event
from app.models.users import User
from app.models.registrations import Registration
from app.models.payments import Payment
from app.models.categories import Category
from app.routers.auth import get_current_user


router = APIRouter(
    prefix="/api/admin",
    tags=["Admin Dashboard"],
)


def make_datetime_aware(value):
    if not value:
        return None
    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)
    return value


def get_registration_date(reg):
    """Safely get creation/registration timestamp from a Registration object."""
    return (
        getattr(reg, "created_at", None)
        or getattr(reg, "registered_at", None)
        or getattr(reg, "registration_date", None)
    )


def get_payment_date(pay):
    """Safely get payment timestamp from a Payment object."""
    return (
        getattr(pay, "paid_at", None)
        or getattr(pay, "created_at", None)
        or getattr(pay, "payment_date", None)
    )


def get_period_boundaries(period, now):
    """
    Returns (period_start, prev_period_start, prev_period_end)
    """
    if period == "today":
        period_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
        prev_period_start = period_start - timedelta(days=1)
        prev_period_end = period_start
    elif period == "7d":
        period_start = now - timedelta(days=7)
        prev_period_start = now - timedelta(days=14)
        prev_period_end = period_start
    elif period == "30d":
        period_start = now - timedelta(days=30)
        prev_period_start = now - timedelta(days=60)
        prev_period_end = period_start
    elif period == "6m":
        period_start = now - timedelta(days=180)
        prev_period_start = now - timedelta(days=360)
        prev_period_end = period_start
    elif period == "year":
        period_start = now.replace(month=1, day=1, hour=0, minute=0, second=0, microsecond=0)
        prev_period_start = period_start.replace(year=period_start.year - 1)
        prev_period_end = period_start
    else:  # "all"
        period_start = None
        prev_period_start = None
        prev_period_end = None

    return period_start, prev_period_start, prev_period_end


def compute_change_percentage(current, previous):
    if previous == 0:
        if current > 0:
            return "+100%"
        return "0%"
    diff = current - previous
    pct = (diff / previous) * 100
    sign = "+" if pct > 0 else ""
    return f"{sign}{pct:.1f}%"


@router.get("/dashboard")
def get_admin_dashboard(
    period: str = "30d",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "ORGANIZER":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only organizers can view the admin dashboard.",
        )

    now = datetime.now(timezone.utc)
    allowed_periods = {"today", "7d", "30d", "6m", "year", "all"}
    if period not in allowed_periods:
        period = "30d"

    period_start, prev_period_start, prev_period_end = get_period_boundaries(period, now)

    events = (
        db.query(Event)
        .filter(Event.organizer_id == current_user.user_id)
        .all()
    )

    event_ids = [event.event_id for event in events]
    total_events = len(events)

    published_events = sum(1 for event in events if str(event.status).upper() == "PUBLISHED")
    draft_events = sum(1 for event in events if str(event.status).upper() == "DRAFT")

    upcoming_events_raw = []
    for event in events:
        start_datetime = make_datetime_aware(event.start_datetime)
        if start_datetime and start_datetime >= now:
            upcoming_events_raw.append(event)

    upcoming_events_raw.sort(key=lambda event: make_datetime_aware(event.start_datetime))
    upcoming_events_count = len(upcoming_events_raw)

    registrations = []
    if event_ids:
        registrations = (
            db.query(Registration)
            .filter(Registration.event_id.in_(event_ids))
            .all()
        )

    active_registrations = [
        reg for reg in registrations
        if str(reg.status).upper() not in ["CANCELLED", "REJECTED"]
    ]

    # Period filtering for active registrations using safe date getter
    if period_start is not None:
        period_active_registrations = [
            reg for reg in active_registrations
            if make_datetime_aware(get_registration_date(reg)) and make_datetime_aware(get_registration_date(reg)) >= period_start
        ]
        prev_active_registrations = [
            reg for reg in active_registrations
            if make_datetime_aware(get_registration_date(reg)) and prev_period_start <= make_datetime_aware(get_registration_date(reg)) < prev_period_end
        ]
    else:
        period_active_registrations = active_registrations
        prev_active_registrations = []

    total_registrations = len(period_active_registrations)
    prev_registrations_count = len(prev_active_registrations)
    registrations_change = compute_change_percentage(total_registrations, prev_registrations_count) if period_start else None

    total_participants = len(
        {
            reg.participant_id
            for reg in period_active_registrations
            if reg.participant_id is not None
        }
    )
    prev_participants = len(
        {
            reg.participant_id
            for reg in prev_active_registrations
            if reg.participant_id is not None
        }
    )
    participants_change = compute_change_percentage(total_participants, prev_participants) if period_start else None

    payments = []
    if event_ids:
        payments = (
            db.query(Payment)
            .filter(Payment.event_id.in_(event_ids))
            .all()
        )

    successful_payments = [
        pay for pay in payments
        if str(pay.status).upper() == "SUCCESS"
    ]

    if period_start is not None:
        period_successful_payments = [
            pay for pay in successful_payments
            if make_datetime_aware(get_payment_date(pay)) and make_datetime_aware(get_payment_date(pay)) >= period_start
        ]
        prev_successful_payments = [
            pay for pay in successful_payments
            if make_datetime_aware(get_payment_date(pay)) and prev_period_start <= make_datetime_aware(get_payment_date(pay)) < prev_period_end
        ]
    else:
        period_successful_payments = successful_payments
        prev_successful_payments = []

    total_revenue = sum(
        (Decimal(str(pay.amount or 0)) for pay in period_successful_payments),
        Decimal("0.00"),
    )
    prev_revenue = sum(
        (Decimal(str(pay.amount or 0)) for pay in prev_successful_payments),
        Decimal("0.00"),
    )
    revenue_change = compute_change_percentage(float(total_revenue), float(prev_revenue)) if period_start else None

    total_users = db.query(User).count()

    average_registrations = (
        round(total_registrations / total_events, 2)
        if total_events else 0
    )

    # Registrations by type (within period)
    registrations_by_type_counts = defaultdict(int)
    event_type_lookup = {event.event_id: (event.event_type or "Other") for event in events}

    for reg in period_active_registrations:
        et = event_type_lookup.get(reg.event_id, "Other")
        registrations_by_type_counts[et] += 1

    colors = ["#10b981", "#f59e0b", "#3b82f6", "#8b5cf6", "#ec4899", "#06b6d4"]
    registrations_by_type = []
    for idx, (label, count) in enumerate(
        sorted(registrations_by_type_counts.items(), key=lambda x: x[1], reverse=True)
    ):
        pct = round((count / total_registrations) * 100, 1) if total_registrations else 0
        registrations_by_type.append({
            "label": label,
            "count": count,
            "percentage": pct,
            "color": colors[idx % len(colors)],
        })

    # Upcoming events list
    upcoming_events = []
    for event in upcoming_events_raw[:8]:
        reg_count = sum(1 for reg in active_registrations if reg.event_id == event.event_id)
        start_dt = event.start_datetime
        dt_str = start_dt.strftime("%d %b %Y, %I:%M %p") if start_dt else "Date not available"
        upcoming_events.append({
            "id": event.event_id,
            "title": event.title,
            "datetime": dt_str,
            "location": event.venue_name or event.address or "Location not specified",
            "status": event.status,
            "registered_count": reg_count,
            "capacity": event.capacity,
            "price": str(event.price) if event.price is not None else "0",
            "currency": event.currency or "INR",
            "event_type": event.event_type,
            "image": event.banner_url,
        })

    events_by_status = {"PUBLISHED": published_events, "DRAFT": draft_events}

    # Chart data aggregation based on period granularity
    registration_counts_map = defaultdict(int)
    for reg in period_active_registrations:
        dt_val = make_datetime_aware(get_registration_date(reg))
        if not dt_val:
            continue
        if period == "today":
            key = dt_val.strftime("%H:00")
        elif period == "7d":
            key = dt_val.strftime("%Y-%m-%d")
        elif period == "30d":
            key = dt_val.strftime("%Y-%m-%d")
        else:
            key = dt_val.strftime("%Y-%m")
        registration_counts_map[key] += 1

    revenue_counts_map = defaultdict(lambda: Decimal("0.00"))
    for pay in period_successful_payments:
        dt_val = make_datetime_aware(get_payment_date(pay))
        if not dt_val:
            continue
        if period == "today":
            key = dt_val.strftime("%H:00")
        elif period == "7d":
            key = dt_val.strftime("%Y-%m-%d")
        elif period == "30d":
            key = dt_val.strftime("%Y-%m-%d")
        else:
            key = dt_val.strftime("%Y-%m")
        revenue_counts_map[key] += Decimal(str(pay.amount or 0))

    # Build chart data series
    monthly_registrations = []
    monthly_revenue = []

    if period == "today":
        for h in range(24):
            k = f"{h:02d}:00"
            label = datetime(2000, 1, 1, h).strftime("%I %p").lstrip("0")
            monthly_registrations.append({
                "month": k,
                "label": label,
                "registrations": registration_counts_map.get(k, 0),
            })
            monthly_revenue.append({
                "month": k,
                "label": label,
                "revenue": float(revenue_counts_map.get(k, Decimal("0.00"))),
            })
    elif period == "7d":
        for i in range(6, -1, -1):
            d = (now - timedelta(days=i)).date()
            k = d.strftime("%Y-%m-%d")
            label = d.strftime("%a")
            monthly_registrations.append({
                "month": k,
                "label": label,
                "registrations": registration_counts_map.get(k, 0),
            })
            monthly_revenue.append({
                "month": k,
                "label": label,
                "revenue": float(revenue_counts_map.get(k, Decimal("0.00"))),
            })
    elif period == "30d":
        for i in range(29, -1, -1):
            d = (now - timedelta(days=i)).date()
            k = d.strftime("%Y-%m-%d")
            label = d.strftime("%d %b")
            monthly_registrations.append({
                "month": k,
                "label": label,
                "registrations": registration_counts_map.get(k, 0),
            })
            monthly_revenue.append({
                "month": k,
                "label": label,
                "revenue": float(revenue_counts_map.get(k, Decimal("0.00"))),
            })
    elif period == "6m":
        months = []
        cur = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        for _ in range(6):
            months.append(cur.strftime("%Y-%m"))
            if cur.month == 1:
                cur = cur.replace(year=cur.year - 1, month=12)
            else:
                cur = cur.replace(month=cur.month - 1)
        months = sorted(months)
        for m in months:
            label = datetime.strptime(m, "%Y-%m").strftime("%b %Y")
            monthly_registrations.append({
                "month": m,
                "label": label,
                "registrations": registration_counts_map.get(m, 0),
            })
            monthly_revenue.append({
                "month": m,
                "label": label,
                "revenue": float(revenue_counts_map.get(m, Decimal("0.00"))),
            })
    elif period == "year":
        months = [f"{now.year}-{m:02d}" for m in range(1, now.month + 1)]
        for m in months:
            label = datetime.strptime(m, "%Y-%m").strftime("%b %Y")
            monthly_registrations.append({
                "month": m,
                "label": label,
                "registrations": registration_counts_map.get(m, 0),
            })
            monthly_revenue.append({
                "month": m,
                "label": label,
                "revenue": float(revenue_counts_map.get(m, Decimal("0.00"))),
            })
    else:  # "all"
        all_keys = sorted(list(set(list(registration_counts_map.keys()) + list(revenue_counts_map.keys()))))
        if not all_keys:
            all_keys = [now.strftime("%Y-%m")]
        for m in all_keys:
            try:
                label = datetime.strptime(m, "%Y-%m").strftime("%b %Y")
            except ValueError:
                label = m
            monthly_registrations.append({
                "month": m,
                "label": label,
                "registrations": registration_counts_map.get(m, 0),
            })
            monthly_revenue.append({
                "month": m,
                "label": label,
                "revenue": float(revenue_counts_map.get(m, Decimal("0.00"))),
            })

    # Event performance
    event_performance = []
    for event in events:
        reg_count = sum(1 for reg in active_registrations if reg.event_id == event.event_id)
        capacity = int(event.capacity or 0)
        utilization = round((reg_count / capacity) * 100, 1) if capacity > 0 else 0
        event_performance.append({
            "event_id": event.event_id,
            "title": event.title,
            "status": event.status,
            "registered_count": reg_count,
            "capacity": capacity,
            "utilization": utilization,
            "event_type": event.event_type,
        })
    event_performance.sort(key=lambda x: x["registered_count"], reverse=True)

    return {
        "stats": {
            "total_events": total_events,
            "published_events": published_events,
            "draft_events": draft_events,
            "total_participants": total_participants,
            "total_registrations": total_registrations,
            "upcoming_events_count": upcoming_events_count,
            "upcoming_period": "Upcoming",
            "total_users": total_users,
            "active_users": total_users,
            "total_revenue": float(total_revenue),
            "average_registrations": average_registrations,
            "events_change": None,
            "participants_change": participants_change,
            "registrations_change": registrations_change,
            "period": period,
        },
        "upcoming_events": upcoming_events,
        "registrations_by_type": registrations_by_type,
        "events_by_status": events_by_status,
        "events_by_category": [],
        "monthly_registrations": monthly_registrations,
        "monthly_revenue": monthly_revenue,
        "event_performance": event_performance,
    }