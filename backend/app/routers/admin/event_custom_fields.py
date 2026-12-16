import json

from fastapi import APIRouter, Depends, Form, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.event_custom_fields import EventCustomField
from app.models.events import Event
from app.models.users import User
from app.routers.auth import get_current_user
from app.services.activity_log_service import get_request_ip, log_activity


router = APIRouter(
    prefix="/event-custom-fields",
    tags=["Event Custom Fields"],
)


# ============================================================
# CONSTANTS
# ============================================================

MAX_FIELDS_PER_EVENT = 10

ALLOWED_FIELD_TYPES = {
    "TEXT",
    "NUMBER",
    "SELECT",
    "TEXTAREA",
    "DATE",
    "EMAIL",
    "PHONE",
}


# ============================================================
# HELPER: CHECK ORGANIZER
# ============================================================

def check_organizer(current_user: User):
    """
    Allow only ORGANIZER users to manage custom fields.
    """

    if current_user.role != "ORGANIZER":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only organizers can manage event custom fields.",
        )


# ============================================================
# HELPER: GET ORGANIZER'S EVENT
# ============================================================

def get_organizer_event(
    event_id: int,
    current_user: User,
    db: Session,
):
    """
    Check:
    1. Current user is an organizer.
    2. Event exists.
    3. Organizer owns the event.
    """

    check_organizer(current_user)

    event = (
        db.query(Event)
        .filter(
            Event.event_id == event_id,
            Event.organizer_id == current_user.user_id,
        )
        .first()
    )

    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found or you do not own this event.",
        )

    return event


# ============================================================
# HELPER: VALIDATE FIELD TYPE
# ============================================================

def validate_field_type(field_type: str):
    """
    Validate custom field type.
    """

    field_type = field_type.strip().upper()

    if field_type not in ALLOWED_FIELD_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Invalid field type. Allowed types: "
                "TEXT, NUMBER, SELECT, TEXTAREA, "
                "DATE, EMAIL, PHONE."
            ),
        )

    return field_type


# ============================================================
# HELPER: PARSE SELECT OPTIONS
# ============================================================

def parse_select_options(
    field_type: str,
    options: str | None,
):
    """
    SELECT fields require at least two options.

    Example frontend sends:

        Beginner,Intermediate,Advanced

    Database stores:

        {
            "options": [
                "Beginner",
                "Intermediate",
                "Advanced"
            ]
        }
    """

    if field_type != "SELECT":
        return None

    if not options or not options.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Options are required for SELECT fields.",
        )

    option_list = [
        option.strip()
        for option in options.split(",")
        if option.strip()
    ]

    # Remove duplicate options while preserving order
    option_list = list(dict.fromkeys(option_list))

    if len(option_list) < 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "SELECT field must have at least "
                "2 options."
            ),
        )

    return {
        "options": option_list
    }


# ============================================================
# HELPER: FORMAT FIELD RESPONSE
# ============================================================

def format_field(field: EventCustomField):
    """
    Convert SQLAlchemy model into JSON-friendly response.
    """

    return {
        "field_id": field.field_id,
        "event_id": field.event_id,
        "field_name": field.field_name,
        "field_type": field.field_type,
        "is_required": field.is_required,
        "display_order": field.display_order,
        "options": field.options,
        "created_at": field.created_at,
    }


# ============================================================
# ORGANIZER
# GET ALL CUSTOM FIELDS FOR OWN EVENT
# ============================================================

@router.get("/event/{event_id}")
def get_event_custom_fields(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Organizer-only endpoint.

    Used by:
        Organizer → Manage Event → Custom Registration Fields

    Organizer can only access fields belonging to their own event.
    """

    # Check organizer + event ownership
    get_organizer_event(
        event_id=event_id,
        current_user=current_user,
        db=db,
    )

    fields = (
        db.query(EventCustomField)
        .filter(
            EventCustomField.event_id == event_id
        )
        .order_by(
            EventCustomField.display_order.asc()
        )
        .all()
    )

    return [
        format_field(field)
        for field in fields
    ]


# ============================================================
# ATTENDEE / PUBLIC
# GET CUSTOM FIELDS FOR EVENT REGISTRATION
# ============================================================

@router.get("/public/event/{event_id}")
def get_public_event_custom_fields(
    event_id: int,
    db: Session = Depends(get_db),
):
    """
    Read-only endpoint used by attendee registration.

    This endpoint DOES NOT allow attendees to modify fields.

    Example:

        GET /event-custom-fields/public/event/1

    Returns the questions configured by the organizer.
    """

    # --------------------------------------------------------
    # Check event exists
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
            detail="Event not found.",
        )

    # --------------------------------------------------------
    # Get custom fields
    # --------------------------------------------------------

    fields = (
        db.query(EventCustomField)
        .filter(
            EventCustomField.event_id == event_id
        )
        .order_by(
            EventCustomField.display_order.asc()
        )
        .all()
    )

    # --------------------------------------------------------
    # Return only information needed by attendee
    # --------------------------------------------------------

    return [
        {
            "field_id": field.field_id,
            "event_id": field.event_id,
            "field_name": field.field_name,
            "field_type": field.field_type,
            "is_required": field.is_required,
            "display_order": field.display_order,
            "options": field.options,
        }
        for field in fields
    ]


# ============================================================
# ORGANIZER
# CREATE CUSTOM FIELD
# ============================================================

@router.post("/")
def create_event_custom_field(
    event_id: int = Form(...),
    field_name: str = Form(...),
    field_type: str = Form(...),
    is_required: bool = Form(False),
    display_order: int = Form(1),
    options: str | None = Form(None),
    request: Request = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Create a custom registration field.

    Organizer only.
    """

    # --------------------------------------------------------
    # Check organizer + ownership
    # --------------------------------------------------------

    get_organizer_event(
        event_id=event_id,
        current_user=current_user,
        db=db,
    )

    # --------------------------------------------------------
    # Clean input
    # --------------------------------------------------------

    field_name = field_name.strip()

    if not field_name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Field name is required.",
        )

    if len(field_name) > 100:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Field name cannot exceed 100 characters.",
        )

    field_type = validate_field_type(field_type)

    # --------------------------------------------------------
    # Display order validation
    # --------------------------------------------------------

    if display_order < 1:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Display order must be at least 1.",
        )

    # --------------------------------------------------------
    # Maximum fields
    # --------------------------------------------------------

    field_count = (
        db.query(EventCustomField)
        .filter(
            EventCustomField.event_id == event_id
        )
        .count()
    )

    if field_count >= MAX_FIELDS_PER_EVENT:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Maximum 10 custom registration "
                "fields are allowed per event."
            ),
        )

    # --------------------------------------------------------
    # Display order duplicate check
    # --------------------------------------------------------

    existing_order = (
        db.query(EventCustomField)
        .filter(
            EventCustomField.event_id == event_id,
            EventCustomField.display_order == display_order,
        )
        .first()
    )

    if existing_order:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "This display order is already used "
                "for this event."
            ),
        )

    # --------------------------------------------------------
    # Parse options
    # --------------------------------------------------------

    parsed_options = parse_select_options(
        field_type=field_type,
        options=options,
    )

    # --------------------------------------------------------
    # Create field
    # --------------------------------------------------------

    new_field = EventCustomField(
        event_id=event_id,
        field_name=field_name,
        field_type=field_type,
        is_required=is_required,
        display_order=display_order,
        options=parsed_options,
    )

    db.add(new_field)
    db.flush()
    log_activity(
        db,
        user_id=current_user.user_id,
        event_id=event_id,
        action="CREATE",
        entity_type="CUSTOM_FIELD",
        entity_id=new_field.field_id,
        description=f"Created custom field '{new_field.field_name}'.",
        request=request,
    )
    db.commit()
    db.refresh(new_field)

    return {
        "message": (
            "Custom registration field "
            "created successfully."
        ),
        "field": format_field(new_field),
    }


# ============================================================
# ORGANIZER
# GET SINGLE CUSTOM FIELD
# ============================================================

@router.get("/{field_id}")
def get_event_custom_field(
    field_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Get one custom field.

    Organizer only.
    """

    check_organizer(current_user)

    field = (
        db.query(EventCustomField)
        .join(
            Event,
            Event.event_id == EventCustomField.event_id,
        )
        .filter(
            EventCustomField.field_id == field_id,
            Event.organizer_id == current_user.user_id,
        )
        .first()
    )

    if not field:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Custom registration field not found.",
        )

    return format_field(field)


# ============================================================
# ORGANIZER
# UPDATE CUSTOM FIELD
# ============================================================

@router.put("/{field_id}")
def update_event_custom_field(
    field_id: int,
    field_name: str = Form(...),
    field_type: str = Form(...),
    is_required: bool = Form(False),
    display_order: int = Form(1),
    options: str | None = Form(None),
    request: Request = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Update an existing custom registration field.

    Organizer only.
    """

    # --------------------------------------------------------
    # Check organizer
    # --------------------------------------------------------

    check_organizer(current_user)

    # --------------------------------------------------------
    # Find field belonging to organizer's event
    # --------------------------------------------------------

    field = (
        db.query(EventCustomField)
        .join(
            Event,
            Event.event_id == EventCustomField.event_id,
        )
        .filter(
            EventCustomField.field_id == field_id,
            Event.organizer_id == current_user.user_id,
        )
        .first()
    )

    if not field:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Custom registration field not found.",
        )

    # --------------------------------------------------------
    # Clean input
    # --------------------------------------------------------

    field_name = field_name.strip()

    if not field_name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Field name is required.",
        )

    if len(field_name) > 100:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Field name cannot exceed 100 characters.",
        )

    field_type = validate_field_type(field_type)

    # --------------------------------------------------------
    # Display order
    # --------------------------------------------------------

    if display_order < 1:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Display order must be at least 1.",
        )

    # --------------------------------------------------------
    # Duplicate display order
    # --------------------------------------------------------

    existing_order = (
        db.query(EventCustomField)
        .filter(
            EventCustomField.event_id == field.event_id,
            EventCustomField.display_order == display_order,
            EventCustomField.field_id != field_id,
        )
        .first()
    )

    if existing_order:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "This display order is already used "
                "for this event."
            ),
        )

    # --------------------------------------------------------
    # Parse options
    # --------------------------------------------------------

    parsed_options = parse_select_options(
        field_type=field_type,
        options=options,
    )

    # --------------------------------------------------------
    # Update
    # --------------------------------------------------------

    field.field_name = field_name
    field.field_type = field_type
    field.is_required = is_required
    field.display_order = display_order
    field.options = parsed_options
    log_activity(
        db,
        user_id=current_user.user_id,
        event_id=field.event_id,
        action="UPDATE",
        entity_type="CUSTOM_FIELD",
        entity_id=field.field_id,
        description=f"Updated custom field '{field.field_name}'.",
        request=request,
    )

    db.commit()
    db.refresh(field)

    return {
        "message": (
            "Custom registration field "
            "updated successfully."
        ),
        "field": format_field(field),
    }


# ============================================================
# ORGANIZER
# DELETE CUSTOM FIELD
# ============================================================

@router.delete("/{field_id}")
def delete_event_custom_field(
    field_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Delete a custom registration field.

    Organizer only.
    """

    # --------------------------------------------------------
    # Check organizer
    # --------------------------------------------------------

    check_organizer(current_user)

    # --------------------------------------------------------
    # Find field belonging to organizer's event
    # --------------------------------------------------------

    field = (
        db.query(EventCustomField)
        .join(
            Event,
            Event.event_id == EventCustomField.event_id,
        )
        .filter(
            EventCustomField.field_id == field_id,
            Event.organizer_id == current_user.user_id,
        )
        .first()
    )

    if not field:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Custom registration field not found.",
        )

    # --------------------------------------------------------
    # Delete
    # --------------------------------------------------------

    log_activity(
        db,
        user_id=current_user.user_id,
        event_id=field.event_id,
        action="DELETE",
        entity_type="CUSTOM_FIELD",
        entity_id=field.field_id,
        description=f"Deleted custom field '{field.field_name}'.",
        request=request,
    )
    db.delete(field)
    db.commit()

    return {
        "message": (
            "Custom registration field "
            "deleted successfully."
        )
    }