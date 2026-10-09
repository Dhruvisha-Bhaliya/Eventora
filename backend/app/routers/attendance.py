from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db

from app.models.users import User
from app.models.events import Event
from app.models.tickets import Ticket
from app.models.registrations import Registration
from app.models.attendance import Attendance

from app.routers.auth import get_current_user


router = APIRouter(
    prefix="/attendance",
    tags=["Attendance"]
)


# ============================================================
# CHECK-IN ATTENDEE USING QR TOKEN
# ============================================================

@router.post("/check-in")
def check_in_attendee(
    qr_token: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # --------------------------------------------------------
    # 1. Only ORGANIZER can scan QR
    # --------------------------------------------------------

    if current_user.role != "ORGANIZER":

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only organizers can check in attendees"
        )

    # --------------------------------------------------------
    # 2. Find ticket
    # --------------------------------------------------------

    ticket = (
        db.query(Ticket)
        .filter(
            Ticket.qr_token == qr_token
        )
        .first()
    )

    if not ticket:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invalid QR code"
        )

    # --------------------------------------------------------
    # 3. Check ticket status
    # --------------------------------------------------------

    if ticket.status != "ACTIVE":

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This ticket is not active"
        )

    # --------------------------------------------------------
    # 4. Find registration
    # --------------------------------------------------------

    registration = (
        db.query(Registration)
        .filter(
            Registration.registration_id
            == ticket.registration_id
        )
        .first()
    )

    if not registration:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Registration not found"
        )

    # --------------------------------------------------------
    # 5. Registration must be CONFIRMED
    # --------------------------------------------------------

    if registration.status != "CONFIRMED":

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Registration is not confirmed"
        )

    # --------------------------------------------------------
    # 6. Find event
    # --------------------------------------------------------

    event = (
        db.query(Event)
        .filter(
            Event.event_id == registration.event_id
        )
        .first()
    )

    if not event:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    # --------------------------------------------------------
    # 7. Verify organizer owns this event
    # --------------------------------------------------------

    if event.organizer_id != current_user.user_id:

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not the organizer of this event"
        )

    # --------------------------------------------------------
    # 8. Check duplicate attendance
    # --------------------------------------------------------

    existing_attendance = (
        db.query(Attendance)
        .filter(
            Attendance.ticket_id == ticket.ticket_id
        )
        .first()
    )

    if existing_attendance:

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Attendee has already checked in"
        )

    # --------------------------------------------------------
    # 9. Create attendance
    # --------------------------------------------------------

    attendance = Attendance(

        ticket_id=ticket.ticket_id,

        event_id=registration.event_id,

        participant_id=registration.participant_id,

        checked_in_by=current_user.user_id,

        status="CHECKED_IN"
    )

    db.add(attendance)

    try:

        db.commit()

        db.refresh(attendance)

    except Exception:

        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to record attendance"
        )

    # --------------------------------------------------------
    # 10. Return success
    # --------------------------------------------------------

    return {

        "message":
            "Attendee checked in successfully",

        "attendance_id":
            attendance.attendance_id,

        "event_id":
            attendance.event_id,

        "participant_id":
            attendance.participant_id,

        "ticket_id":
            attendance.ticket_id,

        "status":
            attendance.status,

        "checked_in_at":
            attendance.checked_in_at
    }