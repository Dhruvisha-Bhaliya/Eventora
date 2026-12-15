import uuid

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.users import User
from app.models.registrations import Registration
from app.models.tickets import Ticket

from app.routers.auth import get_current_user
from app.services.event_session_storage import get_registration_sessions
from app.services.activity_log_service import get_request_ip, log_activity


router = APIRouter(
    prefix="/tickets",
    tags=["Tickets"]
)


def generate_ticket_number():
    return f"TKT-{uuid.uuid4().hex[:10].upper()}"


def ticket_session_details(registration_id: int):
    return get_registration_sessions(registration_id)


# ============================================================
# CREATE TICKET
# ============================================================

@router.post(
    "/registration/{registration_id}",
    status_code=status.HTTP_201_CREATED
)
def create_ticket(
    registration_id: int,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Only attendee can access this
    if current_user.role != "ATTENDEE":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only attendees can create tickets"
        )

    # Find registration
    registration = (
        db.query(Registration)
        .filter(
            Registration.registration_id == registration_id
        )
        .first()
    )

    if not registration:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Registration not found"
        )

    # Make sure registration belongs to logged-in attendee
    if registration.participant_id != current_user.user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only create a ticket for your own registration"
        )

    # Ticket only for confirmed registration
    if registration.status != "CONFIRMED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ticket can only be generated for confirmed registration"
        )

    # Check if ticket already exists
    existing_ticket = (
        db.query(Ticket)
        .filter(
            Ticket.registration_id == registration_id
        )
        .first()
    )

    if existing_ticket:

        return {
            "message": "Ticket already exists",
            "ticket": {
                "ticket_id": existing_ticket.ticket_id,
                "ticket_number": existing_ticket.ticket_number,
                "qr_token": str(existing_ticket.qr_token),
                "status": existing_ticket.status,
                "issued_at": existing_ticket.issued_at,
                "sessions": ticket_session_details(registration.registration_id),
            }
        }

    # Create ticket
    ticket = Ticket(
        registration_id=registration.registration_id,
        ticket_number=generate_ticket_number(),
        qr_token=uuid.uuid4(),
        status="ACTIVE"
    )

    db.add(ticket)
    db.flush()
    log_activity(
        db,
        user_id=current_user.user_id,
        event_id=registration.event_id,
        action="CREATE",
        entity_type="TICKET",
        entity_id=ticket.ticket_id,
        description=f"Generated ticket for registration #{registration.registration_id}.",
        request=request,
    )

    try:
        db.commit()
        db.refresh(ticket)

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create ticket"
        )

    return {
        "message": "Ticket created successfully",
        "ticket": {
            "ticket_id": ticket.ticket_id,
            "ticket_number": ticket.ticket_number,
            "qr_token": str(ticket.qr_token),
            "status": ticket.status,
            "issued_at": ticket.issued_at,
            "sessions": ticket_session_details(registration.registration_id),
        }
    }


# ============================================================
# GET MY TICKET
# ============================================================

@router.get("/registration/{registration_id}")
def get_my_ticket(
    registration_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user.role != "ATTENDEE":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only attendees can view tickets"
        )

    registration = (
        db.query(Registration)
        .filter(
            Registration.registration_id == registration_id,
            Registration.participant_id == current_user.user_id
        )
        .first()
    )

    if not registration:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Registration not found"
        )

    ticket = (
        db.query(Ticket)
        .filter(
            Ticket.registration_id == registration_id
        )
        .first()
    )

    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not generated yet"
        )

    return {
        "ticket_id": ticket.ticket_id,
        "ticket_number": ticket.ticket_number,
        "registration_id": ticket.registration_id,
        "qr_token": str(ticket.qr_token),
        "ticket_url": ticket.ticket_url,
        "status": ticket.status,
        "issued_at": ticket.issued_at,
        "sessions": ticket_session_details(registration.registration_id),
    }