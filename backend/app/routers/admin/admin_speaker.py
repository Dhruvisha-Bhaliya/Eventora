from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
    status,
)
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.speaker import Speaker
from app.models.users import User
from app.routers.auth import get_current_user
from app.schemas.admin.admin_speakerSchema import (
    SpeakerCreate,
    SpeakerUpdate,
    SpeakerResponse,
)

from app.services.speaker_service import (
    create_speaker,
    get_speakers,
    get_speaker_by_id,
    update_speaker,
    deactivate_speaker,
)


router = APIRouter(
    prefix="/api/admin/speakers",
    tags=["Admin Speakers"],
)


# =========================================================
# Helper: Check Organizer
# =========================================================

def check_organizer(current_user: User):
    if current_user.role != "ORGANIZER":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only organizers can manage speakers.",
        )


# =========================================================
# POST - Create Speaker
# =========================================================

@router.post(
    "",
    response_model=SpeakerResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_speaker_route(
    speaker_data: SpeakerCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    check_organizer(current_user)

    if not speaker_data.full_name.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Speaker name cannot be empty.",
        )

    data = speaker_data.model_copy(
        update={
            "full_name": speaker_data.full_name.strip()
        }
    )

    speaker = create_speaker(
        db=db,
        speaker_data=data,
    )

    return speaker


# =========================================================
# GET - Get All Speakers
# =========================================================

@router.get(
    "",
    response_model=list[SpeakerResponse],
)
def get_all_speakers(
    include_inactive: bool = Query(
        default=False,
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    check_organizer(current_user)

    return get_speakers(
        db=db,
        include_inactive=include_inactive,
    )


# =========================================================
# GET - Get One Speaker
# =========================================================

@router.get(
    "/{speaker_id}",
    response_model=SpeakerResponse,
)
def get_one_speaker(
    speaker_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    check_organizer(current_user)

    speaker = get_speaker_by_id(
        db=db,
        speaker_id=speaker_id,
    )

    if not speaker:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Speaker not found.",
        )

    return speaker


# =========================================================
# PUT - Update Speaker
# =========================================================

@router.put(
    "/{speaker_id}",
    response_model=SpeakerResponse,
)
def update_speaker_route(
    speaker_id: int,
    speaker_data: SpeakerUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    check_organizer(current_user)

    speaker = get_speaker_by_id(
        db=db,
        speaker_id=speaker_id,
    )

    if not speaker:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Speaker not found.",
        )

    update_data = speaker_data.model_dump(
        exclude_unset=True,
    )

    if (
        "full_name" in update_data
        and update_data["full_name"] is None
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Speaker name cannot be null.",
        )

    if (
        "full_name" in update_data
        and not update_data["full_name"].strip()
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Speaker name cannot be empty.",
        )

    speaker_data = speaker_data.model_copy(
        update={
            "full_name": (
                speaker_data.full_name.strip()
                if speaker_data.full_name is not None
                else None
            )
        }
    ) if speaker_data.full_name is not None else speaker_data

    speaker = update_speaker(
        db=db,
        speaker=speaker,
        speaker_data=speaker_data,
    )

    return speaker


# =========================================================
# DELETE - Deactivate Speaker
# =========================================================

@router.delete("/speakers/{speaker_id}")
def delete_speaker(
    speaker_id: int,

    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != "ORGANIZER":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only organizers can delete speakers."
        )

    speaker = db.query(Speaker).filter(
        Speaker.speaker_id == speaker_id,
        Speaker.organizer_id == current_user.user_id # Ensures organizer owns the speaker
    ).first()

    if not speaker:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Speaker not found."
        )

    # 1. Delete associated session links first to prevent foreign key constraint errors
    db.query(SessionSpeaker).filter(SessionSpeaker.speaker_id == speaker_id).delete()

    # 2. Delete the speaker record
    db.delete(speaker)
    db.commit()

    return {"message": "Speaker successfully deleted."}