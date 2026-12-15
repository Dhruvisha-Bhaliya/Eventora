
from datetime import datetime, timezone
from zoneinfo import ZoneInfo


def is_registration_closed(event):
    now = datetime.now(timezone.utc)

    deadline = event.registration_deadline
    event_end = event.end_datetime

    # Handle database datetime without timezone.
    if deadline.tzinfo is None:
        deadline = deadline.replace(
            tzinfo=ZoneInfo("Asia/Kolkata")
        )

    if event_end.tzinfo is None:
        event_end = event_end.replace(
            tzinfo=ZoneInfo("Asia/Kolkata")
        )

    deadline = deadline.astimezone(timezone.utc)
    event_end = event_end.astimezone(timezone.utc)

    # Registration closes at the deadline.
    if now >= deadline:
        return True

    # Registration also closes when the event ends.
    if now >= event_end:
        return True

    return False


def check_registration_open(event):
    if is_registration_closed(event):
        return False

    return True
