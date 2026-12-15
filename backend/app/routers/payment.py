
import os
import uuid
from datetime import datetime, timedelta, timezone
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.events import Event
from app.models.registrations import Registration
from app.models.users import User
from app.models.payments import Payment
from app.models.tickets import Ticket
from app.routers.auth import get_current_user
from app.schemas.payment import PaymentInitiate, MockPaymentComplete
from app.services.payment_service import confirm_mock_payment
from app.services.event_session_storage import (
    get_registration_sessions,
    save_registration_sessions,
)
from app.models.refunds import Refund
from app.models.notifications import Notification
from app.services.waitlist_service import promote_waitlist_if_seat_available
from app.services.event_deadline import check_registration_open
from app.services.activity_log_service import get_request_ip, log_activity


router = APIRouter(prefix="/payments", tags=["Eventora Payments"])


def utc_now():
    return datetime.now(timezone.utc)


def ensure_attendee(current_user: User):
    if current_user.role != "ATTENDEE":
        raise HTTPException(
            status_code=403,
            detail="Only attendees can use attendee payments",
        )


def get_owned_registration(db, registration_id, user_id, lock=False):
    query = db.query(Registration).filter(
        Registration.registration_id == registration_id,
        Registration.participant_id == user_id,
    )

    if lock:
        query = query.with_for_update()

    registration = query.first()

    if not registration:
        raise HTTPException(
            status_code=404,
            detail="Registration not found",
        )

    return registration


def get_payment_or_404(db, payment_id, user_id, lock=False):
    query = (
        db.query(Payment)
        .filter(
            Payment.payment_id == payment_id,
            Payment.participant_id == user_id,
        )
    )

    if lock:
        query = query.with_for_update()

    payment = query.first()

    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")

    return payment


@router.post("/initiate", status_code=status.HTTP_201_CREATED)
def initiate_payment(
    payload: PaymentInitiate,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ensure_attendee(current_user)

    try:
        registration = get_owned_registration(
            db,
            payload.registration_id,
            current_user.user_id,
            lock=True,
        )

        # --------------------------------------------------------------
        # CANCELLED REGISTRATION -> REPAYMENT
        # --------------------------------------------------------------
        if registration.status == "CANCELLED":

            if not registration.cancelled_at:
                raise HTTPException(
                    status_code=400,
                    detail="Repayment is not available for this registration",
                )

            cancelled_time = registration.cancelled_at

            if cancelled_time.tzinfo is None:
                cancelled_time = cancelled_time.replace(
                    tzinfo=timezone.utc
                )

            repayment_deadline = (
                cancelled_time + timedelta(hours=24)
            )

            if utc_now() >= repayment_deadline:
                raise HTTPException(
                    status_code=400,
                    detail="The 24-hour repayment window has expired",
                )

            # The original successful payment must have been refunded.
            refunded_payment = (
                db.query(Payment)
                .filter(
                    Payment.registration_id == registration.registration_id,
                    Payment.status == "REFUNDED",
                )
                .order_by(Payment.payment_id.desc())
                .first()
            )

            if not refunded_payment:
                raise HTTPException(
                    status_code=400,
                    detail="No refunded payment found for repayment",
                )

            # Reuse the SAME registration.
            registration.status = "PENDING_PAYMENT"

        # --------------------------------------------------------------
        # NORMAL PENDING PAYMENT
        # --------------------------------------------------------------
        elif registration.status == "PENDING_PAYMENT":
            pass

        # --------------------------------------------------------------
        # ALREADY CONFIRMED
        # --------------------------------------------------------------
        elif registration.status == "CONFIRMED":
            raise HTTPException(
                status_code=409,
                detail="Registration has already been paid",
            )

        # --------------------------------------------------------------
        # ANY OTHER STATUS
        # --------------------------------------------------------------
        else:
            raise HTTPException(
                status_code=400,
                detail="Registration is not awaiting payment",
            )

        # --------------------------------------------------------------
        # EVENT
        # --------------------------------------------------------------
        event = (
            db.query(Event)
            .filter(Event.event_id == registration.event_id)
            .with_for_update()
            .first()
        )

        if not event or event.status != "PUBLISHED":
            raise HTTPException(
                status_code=400,
                detail="Event is not available for payment",
            )

        # Check registration deadline and event end date.
        if not check_registration_open(event):
            raise HTTPException(
                status_code=400,
                detail="Registration deadline has passed. Payment is closed for this event.",
            )

        if not event.is_paid and registration.total_amount <= Decimal("0.00"):
            raise HTTPException(
                status_code=400,
                detail="This event does not require payment",
            )

        # --------------------------------------------------------------
        # AMOUNT
        # --------------------------------------------------------------
        amount = Decimal(str(registration.total_amount))

        if amount <= Decimal("0.00"):
            raise HTTPException(
                status_code=400,
                detail="Invalid registration amount",
            )

        # --------------------------------------------------------------
        # EXISTING INITIATED PAYMENT
        #
        # If the user already has an unfinished payment attempt,
        # reuse it instead of creating unlimited INITIATED payments.
        # --------------------------------------------------------------
        existing_payment = (
            db.query(Payment)
            .filter(
                Payment.registration_id == registration.registration_id,
                Payment.participant_id == current_user.user_id,
                Payment.status == "INITIATED",
            )
            .order_by(Payment.payment_id.desc())
            .first()
        )

        if existing_payment:
            db.commit()
            db.refresh(existing_payment)

            return {
                "message": "Existing payment resumed",
                "payment_id": existing_payment.payment_id,
                "payment_reference": existing_payment.payment_reference,
                "registration_id": existing_payment.registration_id,
                "amount": str(existing_payment.amount),
                "currency": existing_payment.currency,
                "payment_method": existing_payment.payment_method,
                "status": existing_payment.status,
                "mode": "MOCK",
            }

        # --------------------------------------------------------------
        # SAFETY CHECK
        #
        # Only CONFIRMED registrations should have a SUCCESS payment.
        # A CANCELLED registration should have REFUNDED old payments.
        # --------------------------------------------------------------
        if registration.status == "PENDING_PAYMENT":

            successful_payment = (
                db.query(Payment)
                .filter(
                    Payment.registration_id == registration.registration_id,
                    Payment.status == "SUCCESS",
                )
                .first()
            )

            if successful_payment:
                raise HTTPException(
                    status_code=409,
                    detail=(
                        "A successful payment already exists "
                        "for this registration."
                    ),
                )

        # --------------------------------------------------------------
        # CREATE NEW PAYMENT ATTEMPT
        # --------------------------------------------------------------
        payment = Payment(
            registration_id=registration.registration_id,
            participant_id=current_user.user_id,
            event_id=event.event_id,
            payment_reference=f"EVP-{uuid.uuid4().hex.upper()}",
            amount=amount,
            currency=event.currency or "INR",
            payment_method=payload.payment_method,
            status="INITIATED",
        )

        db.add(payment)
        db.flush()
        log_activity(
            db,
            user_id=current_user.user_id,
            event_id=event.event_id,
            action="CREATE",
            entity_type="PAYMENT",
            entity_id=payment.payment_id,
            description=f"Initiated payment for registration #{registration.registration_id}.",
            request=request,
        )
        db.commit()
        db.refresh(payment)

        return {
            "message": "Payment initiated",
            "payment_id": payment.payment_id,
            "payment_reference": payment.payment_reference,
            "registration_id": payment.registration_id,
            "amount": str(payment.amount),
            "currency": payment.currency,
            "payment_method": payment.payment_method,
            "status": payment.status,
            "mode": "MOCK",
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not initiate payment",
        ) from exc

    
@router.post("/{payment_id}/mock-complete")
def complete_mock_payment(
    payment_id: int,
    payload: MockPaymentComplete,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # This endpoint must never be used to confirm real payments.
    if (
        os.getenv("APP_ENV", "development").lower() != "development"
        or os.getenv("EVENTORA_MOCK_PAYMENTS", "false").lower() != "true"
    ):
        raise HTTPException(
            status_code=404,
            detail="Mock payments are disabled",
        )

    ensure_attendee(current_user)

    try:
        payment = get_payment_or_404(
            db, payment_id, current_user.user_id, lock=True
        )

        registration = get_owned_registration(
            db,
            payment.registration_id,
            current_user.user_id,
            lock=True,
        )

        if payment.status == "SUCCESS":
            ticket = (
                db.query(Ticket)
                .filter(
                    Ticket.registration_id == registration.registration_id
                )
                .first()
            )
            if not ticket or ticket.status != "ACTIVE":
                raise HTTPException(
                    status_code=409,
                    detail="No active ticket exists for this payment",
                )
            return {
                "message": "Payment already completed",
                "payment_status": "SUCCESS",
                "registration_status": registration.status,
                "ticket": {
                    "ticket_id": ticket.ticket_id,
                    "ticket_number": ticket.ticket_number,
                    "qr_token": str(ticket.qr_token),
                    "status": ticket.status,
                    "sessions": get_registration_sessions(registration.registration_id),
                },
            }

        if payment.status != "INITIATED":
            raise HTTPException(
                status_code=400,
                detail="This payment attempt is already closed",
            )

        # Get the event related to this registration.
        event = (
            db.query(Event)
            .filter(Event.event_id == registration.event_id)
            .first()
        )

        if not event or not check_registration_open(event):
            raise HTTPException(
                status_code=400,
                detail="Registration deadline has passed. Payment is closed for this event.",
            )

        if payload.outcome == "FAILED":
            payment.status = "FAILED"
            log_activity(
                db,
                user_id=current_user.user_id,
                event_id=payment.event_id,
                action="UPDATE",
                entity_type="PAYMENT",
                entity_id=payment.payment_id,
                description="Marked mock payment as failed.",
                request=request,
            )
            db.commit()
            return {
                "message": "Simulated payment failed",
                "payment_status": "FAILED",
                "ticket": None,
            }

        ticket = confirm_mock_payment(db, payment, registration)
        event = db.query(Event).filter(Event.event_id == payment.event_id).first()
        db.add(
            Notification(
                user_id=current_user.user_id,
                event_id=payment.event_id,
                title="Payment confirmed",
                message=(
                    f"Your payment and registration for {event.title} are confirmed."
                    if event
                    else "Your event payment and registration are confirmed."
                ),
                notification_type="PAYMENT_CONFIRMED",
            )
        )
        if event is not None:
            db.add(
                Notification(
                    user_id=event.organizer_id,
                    event_id=payment.event_id,
                    title="Payment received",
                    message=(
                        f"{current_user.full_name} completed payment for "
                        f"{event.title}."
                    ),
                    notification_type="ORGANIZER_PAYMENT_CONFIRMED",
                )
            )
        log_activity(
            db,
            user_id=current_user.user_id,
            event_id=payment.event_id,
            action="UPDATE",
            entity_type="PAYMENT",
            entity_id=payment.payment_id,
            description="Completed payment and confirmed registration.",
            request=request,
        )
        db.commit()
        db.refresh(payment)
        db.refresh(ticket)

        return {
            "message": "Registration successful",
            "payment_status": payment.status,
            "registration_status": registration.status,
            "ticket": {
                "ticket_id": ticket.ticket_id,
                "ticket_number": ticket.ticket_number,
                "qr_token": str(ticket.qr_token),
                "status": ticket.status,
                "sessions": get_registration_sessions(registration.registration_id),
            },
        }

    except HTTPException:
        db.rollback()
        raise
    except ValueError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not complete payment",
        ) from exc


@router.get("/{payment_id}")
def get_payment_status(
    payment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ensure_attendee(current_user)

    payment = get_payment_or_404(
        db, payment_id, current_user.user_id
    )

    return {
        "payment_id": payment.payment_id,
        "registration_id": payment.registration_id,
        "payment_reference": payment.payment_reference,
        "amount": str(payment.amount),
        "currency": payment.currency,
        "payment_method": payment.payment_method,
        "status": payment.status,
        "paid_at": payment.paid_at,
        "created_at": payment.created_at,
    }


@router.get("/registration/{registration_id}/ticket")
def get_registration_ticket(
    registration_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ensure_attendee(current_user)

    registration = get_owned_registration(
        db, registration_id, current_user.user_id
    )

    ticket = (
        db.query(Ticket)
        .filter(Ticket.registration_id == registration.registration_id)
        .first()
    )

    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    return {
        "registration_id": registration.registration_id,
        "registration_number": registration.registration_number,
        "registration_status": registration.status,
        "ticket_id": ticket.ticket_id,
        "ticket_number": ticket.ticket_number,
        "qr_token": str(ticket.qr_token),
        "ticket_status": ticket.status,
        "sessions": get_registration_sessions(registration.registration_id),
    }


@router.post("/registration/{registration_id}/cancel")
def cancel_registration(
    registration_id: int,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ensure_attendee(current_user)

    # Cancellation is allowed until N hours before event start.
    # Default: 24 hours before event start.
    cutoff_hours = int(
        os.getenv("EVENTORA_CANCELLATION_CUTOFF_HOURS", "24")
    )

    if cutoff_hours < 0:
        raise HTTPException(
            status_code=500,
            detail="Invalid cancellation configuration",
        )

    try:
        # --------------------------------------------------------------
        # 1. Get and lock the attendee's registration
        # --------------------------------------------------------------
        registration = get_owned_registration(
            db,
            registration_id,
            current_user.user_id,
            lock=True,
        )

        if registration.status != "CONFIRMED":
            raise HTTPException(
                status_code=400,
                detail="Only confirmed registrations can be cancelled",
            )

        # --------------------------------------------------------------
        # 2. Get and lock the event
        # --------------------------------------------------------------
        event = (
            db.query(Event)
            .filter(Event.event_id == registration.event_id)
            .with_for_update()
            .first()
        )

        if not event or not event.start_datetime:
            raise HTTPException(
                status_code=400,
                detail="Event start time is unavailable",
            )

        start_time = event.start_datetime

        if start_time.tzinfo is None:
            start_time = start_time.replace(tzinfo=timezone.utc)

        cancellation_deadline = start_time - timedelta(
            hours=cutoff_hours
        )

        if utc_now() >= cancellation_deadline:
            raise HTTPException(
                status_code=400,
                detail="Cancellation deadline has passed",
            )

        # --------------------------------------------------------------
        # 3. Find and lock the ticket
        # --------------------------------------------------------------
        ticket = (
            db.query(Ticket)
            .filter(
                Ticket.registration_id == registration.registration_id
            )
            .with_for_update()
            .first()
        )

        if ticket:
            ticket.status = "CANCELLED"

        # --------------------------------------------------------------
        # 4. Find and lock the successful payment
        # --------------------------------------------------------------
        payment = (
            db.query(Payment)
            .filter(
                Payment.registration_id == registration.registration_id,
                Payment.status == "SUCCESS",
            )
            .with_for_update()
            .first()
        )

        if not payment:
            raise HTTPException(
                status_code=400,
                detail="No successful payment found for this registration",
            )

        # --------------------------------------------------------------
        # 5. Prevent duplicate refund
        # --------------------------------------------------------------
        existing_refund = (
            db.query(Refund)
            .filter(
                Refund.payment_id == payment.payment_id
            )
            .first()
        )

        if existing_refund:
            raise HTTPException(
                status_code=409,
                detail="A refund already exists for this payment",
            )

        # --------------------------------------------------------------
        # 6. Create refund
        # --------------------------------------------------------------
        refund_time = utc_now()

        refund = Refund(
            payment_id=payment.payment_id,
            registration_id=registration.registration_id,
            refund_reference=f"REF-{uuid.uuid4().hex[:12].upper()}",
            amount=payment.amount,
            reason="Registration cancelled by attendee",
            status="PROCESSED",
            requested_at=refund_time,
            processed_at=refund_time,
        )

        db.add(refund)

        # --------------------------------------------------------------
        # 7. Mark original payment as refunded
        # --------------------------------------------------------------
        payment.status = "REFUNDED"

        # --------------------------------------------------------------
        # 8. Cancel registration
        # --------------------------------------------------------------
        registration.status = "CANCELLED"
        registration.cancelled_at = refund_time
        db.add(
            Notification(
                user_id=current_user.user_id,
                event_id=event.event_id,
                title="Registration cancelled",
                message=f"Your registration for {event.title} was cancelled.",
                notification_type="REGISTRATION_CANCELLED",
            )
        )
        db.add(
            Notification(
                user_id=event.organizer_id,
                event_id=event.event_id,
                title="Attendee cancelled a registration",
                message=(
                    f"{current_user.full_name} cancelled their registration "
                    f"for {event.title}."
                ),
                notification_type="ORGANIZER_REGISTRATION_CANCELLED",
            )
        )
        db.add_all(
            [
                Notification(
                    user_id=current_user.user_id,
                    event_id=event.event_id,
                    title="Refund processed",
                    message=(
                        f"Your refund of {payment.currency} {payment.amount} "
                        f"for {event.title} has been processed."
                    ),
                    notification_type="REFUND_PROCESSED",
                ),
                Notification(
                    user_id=event.organizer_id,
                    event_id=event.event_id,
                    title="Registration refund processed",
                    message=(
                        f"A refund of {payment.currency} {payment.amount} "
                        f"was processed for {current_user.full_name} ({event.title})."
                    ),
                    notification_type="ORGANIZER_REFUND_PROCESSED",
                ),
            ]
        )

        promote_waitlist_if_seat_available(db, event)
        log_activity(
            db,
            user_id=current_user.user_id,
            event_id=event.event_id,
            action="CANCEL",
            entity_type="REGISTRATION",
            entity_id=registration.registration_id,
            description=f"Cancelled registration for '{event.title}' and issued a refund.",
            request=request,
        )

        # --------------------------------------------------------------
        # 9. Commit everything together
        # --------------------------------------------------------------
        db.commit()

        db.refresh(refund)

        return {
            "message": "Registration cancelled and refund processed.",
            "registration_id": registration.registration_id,
            "registration_status": registration.status,
            "ticket_status": ticket.status if ticket else None,
            "refund_issued": True,
            "refund": {
                "refund_id": refund.refund_id,
                "refund_reference": refund.refund_reference,
                "amount": str(refund.amount),
                "reason": refund.reason,
                "status": refund.status,
                "requested_at": refund.requested_at,
                "processed_at": refund.processed_at,
            },
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception as exc:
        db.rollback()

        # IMPORTANT: print the real error while developing.
        print("CANCEL REGISTRATION ERROR:", repr(exc))

        raise HTTPException(
            status_code=500,
            detail="Could not cancel registration",
        ) from exc