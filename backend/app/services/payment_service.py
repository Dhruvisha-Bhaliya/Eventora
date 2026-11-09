
import uuid
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models.registrations import Registration
from app.models.tickets import Ticket



def issue_ticket(
    db: Session,
    registration: Registration,
) -> Ticket:
    # Check whether this registration already has a ticket.
    existing_ticket = (
        db.query(Ticket)
        .filter(
            Ticket.registration_id == registration.registration_id
        )
        .with_for_update()
        .first()
    )

    if existing_ticket:
        # Reuse the cancelled ticket after successful repayment.
        if existing_ticket.status == "CANCELLED":
            existing_ticket.status = "ACTIVE"
            existing_ticket.ticket_number = (
                f"TKT-{uuid.uuid4().hex[:12].upper()}"
            )
            existing_ticket.qr_token = uuid.uuid4()
            existing_ticket.issued_at = datetime.now(timezone.utc)

            db.flush()
            return existing_ticket

        # Avoid creating or issuing duplicate active tickets.
        if existing_ticket.status == "ACTIVE":
            return existing_ticket

        raise ValueError(
            "This ticket cannot be reactivated"
        )

    # Create a new ticket if none exists.
    ticket = Ticket(
        registration_id=registration.registration_id,
        ticket_number=f"TKT-{uuid.uuid4().hex[:12].upper()}",
        qr_token=uuid.uuid4(),
        status="ACTIVE",
        issued_at=datetime.now(timezone.utc),
    )

    db.add(ticket)
    db.flush()
    return ticket

def confirm_mock_payment(
    db: Session,
    payment,
    registration: Registration,
) -> Ticket:
    if payment.status == "SUCCESS":
        ticket = (
            db.query(Ticket)
            .filter(
                Ticket.registration_id == registration.registration_id
            )
            .first()
        )
        if not ticket or ticket.status != "ACTIVE":
            raise ValueError("Successful payment has no active ticket")
        return ticket

    if payment.status != "INITIATED":
        raise ValueError("This payment cannot be completed")

    if registration.status != "PENDING_PAYMENT":
        raise ValueError("Registration is not awaiting payment")

    payment.status = "SUCCESS"
    payment.paid_at = datetime.now(timezone.utc)
    payment.gateway_transaction_id = (
        f"MOCK-{uuid.uuid4().hex.upper()}"
    )

    registration.status = "CONFIRMED"

    ticket = issue_ticket(db, registration)

    db.flush()
    return ticket
