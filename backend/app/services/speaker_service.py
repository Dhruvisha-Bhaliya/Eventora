
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.speaker import Speaker
from app.schemas.admin.admin_speakerSchema import (
    SpeakerCreate,
    SpeakerUpdate,
)


def create_speaker(
    db: Session,
    speaker_data: SpeakerCreate,
    commit: bool = True,
) -> Speaker:
    try:
        speaker = Speaker(
            **speaker_data.model_dump(mode="json")
        )
        db.add(speaker)
        db.flush()
        if commit:
            db.commit()
        db.refresh(speaker)
        return speaker
    except Exception:
        db.rollback()
        raise


def get_speakers(
    db: Session,
    include_inactive: bool = False,
) -> list[Speaker]:
    query = db.query(Speaker)

    if not include_inactive:
        query = query.filter(Speaker.is_active.is_(True))

    return query.order_by(Speaker.speaker_id.desc()).all()


def get_speaker_by_id(
    db: Session,
    speaker_id: int,
) -> Speaker | None:
    return (
        db.query(Speaker)
        .filter(Speaker.speaker_id == speaker_id)
        .first()
    )


def update_speaker(
    db: Session,
    speaker: Speaker,
    speaker_data: SpeakerUpdate,
) -> Speaker:
    try:
        update_data = speaker_data.model_dump(
            exclude_unset=True,
            mode="json",
        )

        for field, value in update_data.items():
            setattr(speaker, field, value)

        db.commit()
        db.refresh(speaker)
        return speaker
    except Exception:
        db.rollback()
        raise


def deactivate_speaker(
    db: Session,
    speaker: Speaker,
) -> Speaker:
    try:
        speaker.is_active = False
        db.commit()
        db.refresh(speaker)
        return speaker
    except Exception:
        db.rollback()
        raise