from datetime import datetime, timezone
from decimal import Decimal
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db

from app.models.events import Event
from app.models.users import User
from app.models.registrations import Registration
from app.models.event_custom_fields import EventCustomField
from app.models.registration_field_values import RegistrationFieldValue
from app.models.event_food_menu import EventFoodMenu
from app.routers.auth import get_current_user
from app.utils.event_capabilities import get_event_capabilities

router = APIRouter(
    prefix="/registrations",
    tags=["Event Registrations"]
)


# ============================================================
# GET REGISTRATION FORM
# ============================================================

# ============================================================
# GET REGISTRATION FORM
# ============================================================

@router.get("/form/{event_id}")
def get_registration_form(
    event_id: int,
    db: Session = Depends(get_db)
):

    # --------------------------------------------------------
    # 1. Find Event
    # --------------------------------------------------------

    event = (
        db.query(Event)
        .filter(
            Event.event_id == event_id
        )
        .first()
    )

    if not event:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    # --------------------------------------------------------
    # 2. Check Event Status
    # --------------------------------------------------------

    if event.status != "PUBLISHED":

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Registration is available only for published events"
        )

    # --------------------------------------------------------
    # 3. Get Custom Fields
    # --------------------------------------------------------

    custom_fields = (
        db.query(EventCustomField)
        .filter(
            EventCustomField.event_id == event_id
        )
        .order_by(
            EventCustomField.display_order
        )
        .all()
    )

    # --------------------------------------------------------
    # 4. Get Event Capabilities
    # --------------------------------------------------------

    capabilities = get_event_capabilities(
        event.event_type
    )

    # --------------------------------------------------------
    # 5. Return Event + Capabilities + Fields
    # --------------------------------------------------------

    return {

        "event": {

            "event_id":
                event.event_id,

            "title":
                event.title,

            "description":
                event.description,

            "event_type":
                event.event_type,

            "banner_url":
                event.banner_url,

            "start_datetime":
                event.start_datetime,

            "end_datetime":
                event.end_datetime,

            "registration_deadline":
                event.registration_deadline,

            "venue_name":
                event.venue_name,

            "address":
                event.address,

            "latitude":
                str(event.latitude)
                if event.latitude is not None
                else None,

            "longitude":
                str(event.longitude)
                if event.longitude is not None
                else None,

            "capacity":
                event.capacity,

            "price":
                str(event.price),

            "currency":
                event.currency,

            "is_paid":
                event.is_paid,

            "status":
                event.status
        },

        # ------------------------------------------
        # Event Feature Configuration
        # ------------------------------------------

        "capabilities":
            capabilities,

        # ------------------------------------------
        # Custom Registration Fields
        # ------------------------------------------

        "fields": [

            {

                "field_id":
                    field.field_id,

                "field_name":
                    field.field_name,

                "field_type":
                    field.field_type,

                "is_required":
                    field.is_required,

                "display_order":
                    field.display_order,

                "options":
                    field.options
            }

            for field in custom_fields
        ]
    }


# ============================================================
# GENERATE REGISTRATION NUMBER
# ============================================================

def generate_registration_number():

    return (
        f"REG-{uuid.uuid4().hex[:8].upper()}"
    )


# ============================================================
# CREATE EVENT REGISTRATION
# ============================================================

@router.post(
    "/",
    status_code=status.HTTP_201_CREATED
)
def create_registration(
    event_id: int,
    field_values: dict[str, str] | None = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # --------------------------------------------------------
    # 1. Check User Role
    # --------------------------------------------------------

    if current_user.role != "ATTENDEE":

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only attendees can register for events"
        )

    # --------------------------------------------------------
    # 2. Find Event
    # --------------------------------------------------------

    event = (
        db.query(Event)
        .filter(
            Event.event_id == event_id
        )
        .first()
    )

    if not event:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    # --------------------------------------------------------
    # 3. Check Event Status
    # --------------------------------------------------------

    if event.status != "PUBLISHED":

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Registration is available only for published events"
        )

    # --------------------------------------------------------
    # 4. Check Registration Deadline
    # --------------------------------------------------------

    now = datetime.now(timezone.utc)

    deadline = event.registration_deadline

    if deadline.tzinfo is None:

        deadline = deadline.replace(
            tzinfo=timezone.utc
        )

    if deadline <= now:

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Registration deadline has passed"
        )

    # --------------------------------------------------------
    # 5. Check Duplicate Registration
    # --------------------------------------------------------

    existing_registration = (
        db.query(Registration)
        .filter(
            Registration.event_id == event_id,
            Registration.participant_id == current_user.user_id,
            Registration.status.notin_(
                [
                    "CANCELLED",
                    "REJECTED"
                ]
            )
        )
        .first()
    )

    if existing_registration:

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You are already registered for this event"
        )

    # --------------------------------------------------------
    # 6. Check Event Capacity
    # --------------------------------------------------------

    registered_count = (
        db.query(Registration)
        .filter(
            Registration.event_id == event_id,
            Registration.status.in_(
                [
                    "CONFIRMED",
                    "PENDING_PAYMENT"
                ]
            )
        )
        .count()
    )

    if registered_count >= event.capacity:

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Event is full"
        )

    # --------------------------------------------------------
    # 7. Get Custom Fields
    # --------------------------------------------------------

    custom_fields = (
        db.query(EventCustomField)
        .filter(
            EventCustomField.event_id == event_id
        )
        .order_by(
            EventCustomField.display_order
        )
        .all()
    )

    field_values = field_values or {}

    # --------------------------------------------------------
    # 8. Validate Required Custom Fields
    # --------------------------------------------------------

    for field in custom_fields:

        value = field_values.get(
            str(field.field_id)
        )

        if field.is_required:

            if (
                value is None
                or str(value).strip() == ""
            ):

                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=(
                        f"{field.field_name} is required"
                    )
                )

    # --------------------------------------------------------
    # 9. Validate Submitted Field IDs
    # --------------------------------------------------------

    valid_field_ids = {

        str(field.field_id)

        for field in custom_fields
    }

    for submitted_field_id in field_values.keys():

        if (
            str(submitted_field_id)
            not in valid_field_ids
        ):

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    f"Invalid custom field: "
                    f"{submitted_field_id}"
                )
            )

    # --------------------------------------------------------
    # 10. Determine Registration Status
    # --------------------------------------------------------

    if event.is_paid:

        registration_status = "PENDING_PAYMENT"

        total_amount = event.price

    else:

        registration_status = "CONFIRMED"

        total_amount = Decimal("0.00")

    # --------------------------------------------------------
    # 11. Create Registration
    # --------------------------------------------------------

    registration = Registration(

        event_id=event.event_id,

        participant_id=current_user.user_id,

        registration_number=(
            generate_registration_number()
        ),

        status=registration_status,

        total_amount=total_amount
    )

    db.add(registration)

    # Generate registration_id
    db.flush()

    # --------------------------------------------------------
    # 12. Save Custom Field Values
    # --------------------------------------------------------

    for field in custom_fields:

        value = field_values.get(
            str(field.field_id)
        )

        if value is not None:

            registration_field_value = (
                RegistrationFieldValue(

                    registration_id=(
                        registration.registration_id
                    ),

                    field_id=field.field_id,

                    field_value=str(value)
                )
            )

            db.add(
                registration_field_value
            )

    # --------------------------------------------------------
    # 13. Commit Transaction
    # --------------------------------------------------------

    try:

        db.commit()

        db.refresh(registration)

    except Exception:

        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create registration"
        )

    # --------------------------------------------------------
    # 14. Response
    # --------------------------------------------------------

    return {

        "message":
            "Registration created successfully",

        "registration_id":
            registration.registration_id,

        "registration_number":
            registration.registration_number,

        "event_id":
            registration.event_id,

        "participant_id":
            registration.participant_id,

        "status":
            registration.status,

        "total_amount":
            str(registration.total_amount)
    }

# ============================================================
# GET MY REGISTRATION
# ============================================================

@router.get("/event/{event_id}/my")
def get_my_registration(
    event_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != "ATTENDEE":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only attendees can view registrations"
        )

    registration = (
        db.query(Registration)
        .filter(
            Registration.event_id == event_id,
            Registration.participant_id == current_user.user_id,
            Registration.status.notin_(
                ["CANCELLED", "REJECTED"]
            )
        )
        .order_by(
            Registration.registration_id.desc()
        )
        .first()
    )

    if not registration:
        return {
            "registered": False
        }

    return {
        "registered": True,
        "registration_id": registration.registration_id,
        "registration_number": registration.registration_number,
        "event_id": registration.event_id,
        "participant_id": registration.participant_id,
        "status": registration.status,
        "total_amount": str(registration.total_amount)
    }


# ============================================================
# GET EVENT FOOD MENU
# ============================================================

@router.get("/event/{event_id}/food-menu")
def get_event_food_menu(
    event_id: int,
    db: Session = Depends(get_db)
):
    # --------------------------------------------------------
    # 1. Find published event
    # --------------------------------------------------------

    event = (
        db.query(Event)
        .filter(
            Event.event_id == event_id,
            Event.status == "PUBLISHED"
        )
        .first()
    )

    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    # --------------------------------------------------------
    # 2. Get food items
    # --------------------------------------------------------

    food_items = (
        db.query(EventFoodMenu)
        .filter(
            EventFoodMenu.event_id == event_id
        )
        .order_by(
            EventFoodMenu.food_category.asc(),
            EventFoodMenu.item_name.asc()
        )
        .all()
    )

    # --------------------------------------------------------
    # 3. Return food menu
    # --------------------------------------------------------

    return {
        "event_id": event_id,

        "food_menu": [
            {
                "menu_id": food.menu_id,
                "item_name": food.item_name,
                "food_category": food.food_category,
                "description": food.description,
                "is_vegetarian": food.is_vegetarian,
                "price": str(food.price)
            }
            for food in food_items
        ]
    }