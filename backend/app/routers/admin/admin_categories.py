from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.categories import Category
from app.models.events import Event
from app.models.users import User
from app.routers.auth import get_current_user
from app.schemas.admin.admin_category import (
    CategoryCreate,
    CategoryResponse,
    CategoryUpdate,
)
from app.services.activity_log_service import get_request_ip, log_activity

router = APIRouter(
    prefix="/api/admin/categories",
    tags=["Admin Categories"],
)


def require_organizer(current_user: User):
    if current_user.role != "ORGANIZER":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only organizers can manage categories.",
        )


def category_to_dict(category: Category, event_count: int = 0) -> dict:
    return {
        "category_id": category.category_id,
        "name": category.name,
        "description": category.description,
        "is_active": category.is_active,
        "created_at": category.created_at,
        "event_count": event_count,
    }


def name_exists(db: Session, name: str, exclude_id: int | None = None) -> bool:
    query = db.query(Category).filter(
        func.lower(Category.name) == name.lower()
    )
    if exclude_id is not None:
        query = query.filter(Category.category_id != exclude_id)
    return query.first() is not None


def count_events(db: Session, category_id: int) -> int:
    return (
        db.query(func.count(Event.event_id))
        .filter(Event.category_id == category_id)
        .scalar()
        or 0
    )


# ---------------------------------------------------------------- LIST
@router.get("", response_model=list[CategoryResponse])
def get_categories(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_organizer(current_user)

    rows = (
        db.query(
            Category,
            func.count(Event.event_id).label("event_count"),
        )
        .outerjoin(Event, Event.category_id == Category.category_id)
        .group_by(Category.category_id)
        .order_by(Category.name.asc())
        .all()
    )

    return [category_to_dict(cat, cnt) for cat, cnt in rows]


# ---------------------------------------------------------------- GET ONE
@router.get("/{category_id}", response_model=CategoryResponse)
def get_category_by_id(
    category_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_organizer(current_user)

    category = (
        db.query(Category)
        .filter(Category.category_id == category_id)
        .first()
    )

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found.",
        )

    return category_to_dict(category, count_events(db, category_id))


# ---------------------------------------------------------------- CREATE
@router.post(
    "",
    response_model=CategoryResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_category(
    data: CategoryCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_organizer(current_user)

    if name_exists(db, data.name):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A category with this name already exists.",
        )

    try:
        category = Category(
            name=data.name,
            description=data.description,
            is_active=data.is_active,
        )
        db.add(category)
        db.flush()
        log_activity(
            db,
            user_id=current_user.user_id,
            action="CREATE",
            entity_type="CATEGORY",
            entity_id=category.category_id,
            description=f"Created category '{category.name}'.",
            request=request,
        )
        db.commit()
        db.refresh(category)
        return category_to_dict(category, 0)

    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create category: {str(exc)}",
        )


# ---------------------------------------------------------------- UPDATE
@router.put("/{category_id}", response_model=CategoryResponse)
def update_category(
    category_id: int,
    data: CategoryUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_organizer(current_user)

    category = (
        db.query(Category)
        .filter(Category.category_id == category_id)
        .first()
    )

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found.",
        )

    update_data = data.model_dump(exclude_unset=True)

    new_name = update_data.get("name")
    if new_name and name_exists(db, new_name, exclude_id=category_id):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A category with this name already exists.",
        )

    try:
        for key, value in update_data.items():
            # description may legitimately be cleared to None
            if key == "description" or value is not None:
                setattr(category, key, value)

        log_activity(
            db,
            user_id=current_user.user_id,
            action="UPDATE",
            entity_type="CATEGORY",
            entity_id=category.category_id,
            description=f"Updated category '{category.name}'.",
            request=request,
        )
        db.commit()
        db.refresh(category)
        return category_to_dict(category, count_events(db, category_id))

    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update category: {str(exc)}",
        )


# ---------------------------------------------------------------- TOGGLE
@router.patch("/{category_id}/toggle", response_model=CategoryResponse)
def toggle_category_status(
    category_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_organizer(current_user)

    category = (
        db.query(Category)
        .filter(Category.category_id == category_id)
        .first()
    )

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found.",
        )

    category.is_active = not category.is_active
    log_activity(
        db,
        user_id=current_user.user_id,
        action="UPDATE",
        entity_type="CATEGORY",
        entity_id=category.category_id,
        description=(
            f"Set category '{category.name}' to "
            f"{'active' if category.is_active else 'inactive'}."
        ),
        request=request,
    )
    db.commit()
    db.refresh(category)

    return category_to_dict(category, count_events(db, category_id))


# ---------------------------------------------------------------- DELETE
@router.delete("/{category_id}", status_code=status.HTTP_200_OK)
def delete_category(
    category_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    require_organizer(current_user)

    category = (
        db.query(Category)
        .filter(Category.category_id == category_id)
        .first()
    )

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found.",
        )

    used_by = count_events(db, category_id)
    if used_by > 0:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                f"Cannot delete: {used_by} event(s) use this category. "
                "Deactivate it instead."
            ),
        )

    log_activity(
        db,
        user_id=current_user.user_id,
        action="DELETE",
        entity_type="CATEGORY",
        entity_id=category.category_id,
        description=f"Deleted category '{category.name}'.",
        request=request,
    )
    db.delete(category)
    db.commit()

    return {"message": "Category deleted successfully."}