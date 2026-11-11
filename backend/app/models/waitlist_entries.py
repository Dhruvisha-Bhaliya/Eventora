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


class WaitlistEntry(Base):
    """
    SQLAlchemy model for the 'waitlist_entries' table.

    Stores participants waiting for an event when the event
    has reached its registration capacity.
    """

    __tablename__ = "waitlist_entries"

    # ------------------------------------------------------------------
    # Primary Key
    # ------------------------------------------------------------------

    waitlist_id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
    )

    # ------------------------------------------------------------------
    # Foreign Keys
    # ------------------------------------------------------------------

    event_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "events.event_id",
            ondelete="CASCADE",
        ),
        nullable=False,
    )

    participant_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "users.user_id",
            ondelete="CASCADE",
        ),
        nullable=False,
    )

    registration_id: Mapped[int | None] = mapped_column(
        BigInteger,
        ForeignKey(
            "registrations.registration_id",
            ondelete="SET NULL",
        ),
        nullable=True,
    )

    # ------------------------------------------------------------------
    # Waitlist Information
    # ------------------------------------------------------------------

    position: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="WAITING",
        server_default="WAITING",
    )

    # ------------------------------------------------------------------
    # Timestamps
    # ------------------------------------------------------------------

    joined_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    promoted_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    __table_args__ = (
        CheckConstraint(
            "status IN ('WAITING', 'PROMOTED', 'CANCELLED', 'EXPIRED')",
            name="chk_waitlist_status",
        ),
    )