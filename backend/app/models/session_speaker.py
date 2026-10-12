from datetime import datetime

from sqlalchemy import (
    BigInteger,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    String,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class SessionSpeaker(Base):
    """
    SQLAlchemy model for the 'session_speakers' table.
    """

    __tablename__ = "session_speakers"

    # Composite Primary Key + Foreign Keys
    session_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "event_sessions.session_id",
            ondelete="CASCADE",
        ),
        primary_key=True,
        nullable=False,
    )

    speaker_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "speakers.speaker_id",
            ondelete="RESTRICT",
        ),
        primary_key=True,
        nullable=False,
    )

    # Speaker's Role in the Session
    speaker_role: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        default="SPEAKER",
        server_default="SPEAKER",
    )

    display_order: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=1,
        server_default="1",
    )

    # Timestamp
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    # Database Constraints
    __table_args__ = (
        CheckConstraint(
            "display_order > 0",
            name="chk_session_speakers_display_order",
        ),
        CheckConstraint(
            "speaker_role IN "
            "('SPEAKER', 'HOST', 'MENTOR', "
            "'JUDGE', 'PANELIST', 'GUEST')",
            name="chk_session_speakers_role",
        ),
    )