import json
import os
import uuid
from pathlib import Path

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    Request,
    UploadFile,
    status,
)
from sqlalchemy.orm import Session

from app.database import get_db

from app.models.events import Event
from app.models.users import User
from app.models.categories import Category
from app.models.event_images import EventImage
from app.models.event_food_menu import EventFoodMenu
from app.models.event_speaker import EventSpeaker
from app.models.speaker import Speaker
from app.models.notifications import Notification

from app.schemas.admin.admin_event import (
    EventCreate,
    EventResponse,
    EventListResponse,
    EventUpdate,
    EventImageResponse,
    EventStatusUpdate,
)

from app.routers.auth import get_current_user
from app.services.activity_log_service import get_request_ip, log_activity


router = APIRouter(
    prefix="/api/admin/events",
    tags=["Admin Events"],
)


UPLOAD_DIR = Path("uploads/events")

UPLOAD_DIR.mkdir(
    parents=True,
    exist_ok=True,
)


@router.get("/categories")
def get_categories(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "ORGANIZER":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only organizers can view categories.",
        )

    categories = (
        db.query(Category)
        .filter(
            Category.is_active == True
        )
        .order_by(
            Category.name.asc()
        )
        .all()
    )

    return categories


@router.post(
    "",
    response_model=EventResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_event(
    request: Request,
    event_data: str = Form(...),
    event_image: UploadFile | None = File(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "ORGANIZER":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only organizers can create events.",
        )

    try:
        event_dict = json.loads(event_data)
        event_data_obj = EventCreate(**event_dict)

    except json.JSONDecodeError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid event JSON.",
        )

    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        )

    category = (
        db.query(Category)
        .filter(
            Category.category_id == event_data_obj.category_id,
            Category.is_active == True,
        )
        .first()
    )

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found or inactive.",
        )

    if event_data_obj.end_datetime <= event_data_obj.start_datetime:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="End date/time must be after start date/time.",
        )

    if event_data_obj.registration_deadline > event_data_obj.start_datetime:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Registration deadline must be before or equal to start time.",
        )

    if not event_data_obj.is_paid and event_data_obj.price != 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Free events must have price 0.",
        )

    if event_data_obj.is_paid and event_data_obj.price <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Paid events must have a price greater than 0.",
        )

    saved_image_path = None
    image_url = None

    try:
        if event_image:
            allowed_types = {
                "image/jpeg": ".jpg",
                "image/png": ".png",
                "image/webp": ".webp",
            }

            if event_image.content_type not in allowed_types:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Only JPG, PNG and WEBP images are allowed.",
                )

            extension = allowed_types[event_image.content_type]
            filename = f"{uuid.uuid4().hex}{extension}"
            saved_image_path = UPLOAD_DIR / filename

            image_content = await event_image.read()

            max_size = 5 * 1024 * 1024

            if len(image_content) > max_size:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Image size cannot exceed 5 MB.",
                )

            with open(saved_image_path, "wb") as buffer:
                buffer.write(image_content)

            image_url = f"/uploads/events/{filename}"

        event = Event(
            organizer_id=current_user.user_id,
            category_id=event_data_obj.category_id,
            title=event_data_obj.title,
            description=event_data_obj.description,
            event_type=event_data_obj.event_type,
            banner_url=image_url or event_data_obj.banner_url,
            start_datetime=event_data_obj.start_datetime,
            end_datetime=event_data_obj.end_datetime,
            venue_name=event_data_obj.venue_name,
            address=event_data_obj.address,
            latitude=event_data_obj.latitude,
            longitude=event_data_obj.longitude,
            capacity=event_data_obj.capacity,
            registration_deadline=event_data_obj.registration_deadline,
            price=event_data_obj.price,
            currency=event_data_obj.currency,
            is_paid=event_data_obj.is_paid,
            status=event_data_obj.status,
        )

        db.add(event)
        db.flush()

        log_activity(
            db,
            user_id=current_user.user_id,
            event_id=event.event_id,
            action="CREATE",
            entity_type="EVENT",
            entity_id=event.event_id,
            description=f"Created event '{event.title}'.",
            request=request,
        )

        db.add(
            Notification(
                user_id=current_user.user_id,
                event_id=event.event_id,
                title="Event created successfully",
                message=f"{event.title} has been added to your events.",
                notification_type="EVENT_CREATED",
            )
        )

        if image_url:
            event_image_record = EventImage(
                event_id=event.event_id,
                image_url=image_url,
                display_order=1,
            )

            db.add(event_image_record)

        for index, food in enumerate(
            event_data_obj.food_menu,
            start=1,
        ):
            food_menu_record = EventFoodMenu(
                event_id=event.event_id,
                item_name=food.item_name,
                food_category=food.food_category,
                description=food.description,
                is_vegetarian=food.is_vegetarian,
                price=food.price,
            )

            db.add(food_menu_record)

        for item in event_data_obj.speakers:
            speaker = (
                db.query(Speaker)
                .filter(
                    Speaker.speaker_id == item.speaker_id,
                    Speaker.is_active.is_(True),
                )
                .first()
            )

            if speaker is None:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=(
                        f"Speaker {item.speaker_id} "
                        "does not exist or is inactive."
                    ),
                )

            assignment = EventSpeaker(
                event_id=event.event_id,
                speaker_id=item.speaker_id,
                speaker_role=item.speaker_role,
                display_order=item.display_order,
            )

            db.add(assignment)

        # Existing commit stays here
        db.commit()
        db.refresh(event)

        return event

    except HTTPException:
        db.rollback()

        if saved_image_path and saved_image_path.exists():
            os.remove(saved_image_path)

        raise

    except Exception as exc:
        db.rollback()

        if saved_image_path and saved_image_path.exists():
            os.remove(saved_image_path)

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create event: {str(exc)}",
        )


@router.get(
    "",
    response_model=list[EventListResponse],
)
def get_events(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "ORGANIZER":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only organizers can view events.",
        )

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
            Event.organizer_id == current_user.user_id
        )
        .order_by(
            Event.created_at.desc()
        )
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

@router.patch(
    "/{event_id}/status"
)
def update_event_status(
    event_id: int,
    status_data: EventStatusUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Only organizer can update status
    if current_user.role != "ORGANIZER":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only organizers can update event status.",
        )

    # Find only the organizer's own event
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
            detail="Event not found or unauthorized.",
        )

    # Allow only these statuses
    new_status = status_data.status.upper()

    if new_status not in ["DRAFT", "PUBLISHED"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Status must be DRAFT or PUBLISHED.",
        )

    # Update status
    event.status = new_status
    log_activity(
        db,
        user_id=current_user.user_id,
        event_id=event.event_id,
        action="UPDATE",
        entity_type="EVENT",
        entity_id=event.event_id,
        description=f"Changed event '{event.title}' status to {new_status}.",
        request=request,
    )

    db.commit()
    db.refresh(event)

    return {
        "message": "Event status updated successfully.",
        "event_id": event.event_id,
        "status": event.status,
    }


@router.get(
    "/{event_id}",
    response_model=EventResponse,
)
def get_event_by_id(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # 1. Check organizer permission
    if current_user.role != "ORGANIZER":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only organizers can view event details.",
        )

    # 2. Fetch event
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
            detail="Event not found or unauthorized.",
        )

    # 3. Fetch food menu for this event
    food_items = (
        db.query(EventFoodMenu)
        .filter(EventFoodMenu.event_id == event.event_id)
        .order_by(EventFoodMenu.menu_id.asc())
        .all()
    )

    event.food_menu = [
        {
            "menu_id": food.menu_id,
            "event_id": food.event_id,
            "item_name": food.item_name,
            "food_category": food.food_category,
            "description": food.description,
            "is_vegetarian": food.is_vegetarian,
            "price": food.price,
        }
        for food in food_items
    ]

    # 4. Fetch speakers assigned to this event
    assignments = (
        db.query(EventSpeaker, Speaker)
        .join(
            Speaker,
            EventSpeaker.speaker_id == Speaker.speaker_id,
        )
        .filter(EventSpeaker.event_id == event.event_id)
        .order_by(EventSpeaker.display_order.asc())
        .all()
    )

    event.speakers = [
        {
            "speaker_id": speaker.speaker_id,
            "full_name": speaker.full_name,
            "job_title": speaker.job_title,
            "company_name": speaker.company_name,
            "bio": speaker.bio,
            "expertise": speaker.expertise,
            "profile_image_url": speaker.profile_image_url,
            "linkedin_url": speaker.linkedin_url,
            "speaker_role": assignment.speaker_role,
            "display_order": assignment.display_order,
        }
        for assignment, speaker in assignments
    ]
    return event


@router.put(
    "/{event_id}",
    response_model=EventResponse,
)
async def update_event(
    request: Request,
    event_id: int,
    event_data: str = Form(...),
    event_image: UploadFile | None = File(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "ORGANIZER":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only organizers can update events.",
        )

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
            detail="Event not found or unauthorized.",
        )

    try:
        event_dict = json.loads(event_data)
        event_update_obj = EventUpdate(**event_dict)

    except json.JSONDecodeError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid event JSON.",
        )

    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        )

    saved_image_path = None
    old_image_path = None

    try:
        if event_image:
            allowed_types = {
                "image/jpeg": ".jpg",
                "image/png": ".png",
                "image/webp": ".webp",
            }

            if event_image.content_type not in allowed_types:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Only JPG, PNG and WEBP images are allowed.",
                )

            extension = allowed_types[event_image.content_type]
            filename = f"{uuid.uuid4().hex}{extension}"
            saved_image_path = UPLOAD_DIR / filename

            image_content = await event_image.read()

            if len(image_content) > 5 * 1024 * 1024:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Image size cannot exceed 5 MB.",
                )

            with open(saved_image_path, "wb") as buffer:
                buffer.write(image_content)

            if event.banner_url and event.banner_url.startswith("/uploads/"):
                relative_path = event.banner_url.lstrip("/")
                old_image_path = Path(relative_path)

            event.banner_url = f"/uploads/events/{filename}"

        update_data = event_update_obj.model_dump(
            exclude_unset=True
        )

        food_menu_data = update_data.pop(
            "food_menu",
            None
        )
        speaker_data = update_data.pop("speakers", None)

        for key, value in update_data.items():
            if value is not None:
                setattr(event, key, value)

        if event.end_datetime <= event.start_datetime:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="End date/time must be after start date/time.",
            )

        if event.registration_deadline > event.start_datetime:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Registration deadline must be before or equal to start time.",
            )

        if not event.is_paid and event.price != 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Free events must have price 0.",
            )

        if event.is_paid and event.price <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Paid events must have a price greater than 0.",
            )

        if food_menu_data is not None:
            db.query(EventFoodMenu).filter(
                EventFoodMenu.event_id == event_id
            ).delete()

            for food in food_menu_data:
                db.add(
                    EventFoodMenu(
                        event_id=event.event_id,
                        item_name=food["item_name"],
                        food_category=food["food_category"],
                        description=food.get("description"),
                        is_vegetarian=food.get(
                            "is_vegetarian",
                            False
                        ),
                        price=food.get(
                            "price",
                            0
                        ),
                    )
                )
        if speaker_data is not None:
            db.query(EventSpeaker).filter(
                EventSpeaker.event_id == event.event_id
            ).delete(synchronize_session=False)

            for item in speaker_data:
                speaker_id = item["speaker_id"]
                speaker_role = item.get("speaker_role", "SPEAKER")
                display_order = item.get("display_order", 1)

                speaker = (
                    db.query(Speaker)
                    .filter(
                        Speaker.speaker_id == speaker_id,
                        Speaker.is_active.is_(True),
                    )
                    .first()
                )

                if speaker is None:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=(
                            f"Speaker {speaker_id} "
                            "does not exist or is inactive."
                        ),
                    )

                db.add(
                    EventSpeaker(
                        event_id=event.event_id,
                        speaker_id=speaker_id,
                        speaker_role=speaker_role,
                        display_order=display_order,
                    )
                )

        log_activity(
            db,
            user_id=current_user.user_id,
            event_id=event.event_id,
            action="UPDATE",
            entity_type="EVENT",
            entity_id=event.event_id,
            description=f"Updated event '{event.title}'.",
            request=request,
        )
        db.commit()
        db.refresh(event)

        if old_image_path and old_image_path.exists():
            try:
                os.remove(old_image_path)
            except OSError:
                pass

        return event

    except HTTPException:
        db.rollback()

        if saved_image_path and saved_image_path.exists():
            os.remove(saved_image_path)

        raise

    except Exception as exc:
        db.rollback()

        if saved_image_path and saved_image_path.exists():
            os.remove(saved_image_path)

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update event: {str(exc)}",
        )


@router.delete(
    "/{event_id}",
    status_code=status.HTTP_200_OK,
)
def delete_event(
    event_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "ORGANIZER":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only organizers can delete events.",
        )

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
            detail="Event not found or unauthorized.",
        )

    if event.banner_url and event.banner_url.startswith("/uploads/"):
        file_path = Path(
            event.banner_url.lstrip("/")
        )

        if file_path.exists():
            try:
                os.remove(file_path)
            except OSError:
                pass

    log_activity(
        db,
        user_id=current_user.user_id,
        event_id=event.event_id,
        action="DELETE",
        entity_type="EVENT",
        entity_id=event.event_id,
        description=f"Deleted event '{event.title}'.",
        request=request,
    )
    db.delete(event)
    db.commit()

    return {"message": "Event deleted successfully."}

