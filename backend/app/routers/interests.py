from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from sqlalchemy import select, delete
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.categories import Category
from app.models.user_interests import UserInterest
from app.services.recommendation import recommend_events
from app.routers.auth import get_current_user
from app.services.activity_log_service import get_request_ip, log_activity

router = APIRouter(prefix="/api/interests", tags=["interests"])

class InterestsIn(BaseModel):
    category_ids: list[int]

# Your own categories endpoint (does not touch your friend's)
@router.get("/categories")
def interest_categories(db: Session = Depends(get_db)):
    rows = db.execute(
        select(Category).where(Category.is_active == True).order_by(Category.name)
    ).scalars().all()
    return [{"category_id": c.category_id, "name": c.name} for c in rows]

@router.get("/me")
def get_my_interests(db: Session = Depends(get_db), user=Depends(get_current_user)):
    ids = db.scalars(select(UserInterest.category_id)
                     .where(UserInterest.user_id == user.user_id)).all()
    return {"category_ids": ids}

@router.put("/me")
def save_my_interests(
    body: InterestsIn,
    request: Request,
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):
    ids = set(body.category_ids)
    valid = set(db.scalars(select(Category.category_id)
                .where(Category.category_id.in_(ids), Category.is_active == True)))
    if ids - valid:
        raise HTTPException(400, "Invalid category")
    db.execute(delete(UserInterest).where(UserInterest.user_id == user.user_id))
    db.add_all([UserInterest(user_id=user.user_id, category_id=c) for c in valid])
    log_activity(
        db,
        user_id=user.user_id,
        action="UPDATE",
        entity_type="INTERESTS",
        entity_id=user.user_id,
        description=f"Updated {len(valid)} interest categories.",
        request=request,
    )
    db.commit()
    return {"category_ids": list(valid)}

@router.get("/recommended")
def recommended(limit: int = 6, db: Session = Depends(get_db),
                user=Depends(get_current_user)):
    return recommend_events(db, user.user_id, limit)