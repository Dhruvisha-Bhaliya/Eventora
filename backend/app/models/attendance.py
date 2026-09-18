from datetime import datetime

from sqlalchemy import (
    BigInteger,
    DateTime,
    ForeignKey,
    String,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Attendance(Base):
    """
    SQLAlchemy model for the 'attendance' table.
    """

    __tablename__ = "attendance"

    # ------------------------------------------------------------------
    # Primary Key
    # ------------------------------------------------------------------

    attendance_id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
    )

    # ------------------------------------------------------------------
    # Foreign Keys
    # ------------------------------------------------------------------

    ticket_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "tickets.ticket_id",
            ondelete="RESTRICT",
        ),
        unique=True,
        nullable=False,
    )

    event_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "events.event_id",
            ondelete="RESTRICT",
        ),
        nullable=False,
    )

    participant_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "users.user_id",
            ondelete="RESTRICT",
        ),
        nullable=False,
    )

    checked_in_by: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "users.user_id",
            ondelete="RESTRICT",
        ),
        nullable=False,
    )

    # ------------------------------------------------------------------
    # Attendance Information
    # ------------------------------------------------------------------

    checked_in_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="CHECKED_IN",
        server_default="CHECKED_IN",
    )