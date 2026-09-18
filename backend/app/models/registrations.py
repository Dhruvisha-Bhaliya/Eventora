from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    BigInteger,
    DateTime,
    ForeignKey,
    Numeric,
    String,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Registration(Base):
    """
    SQLAlchemy model for the 'registrations' table.
    """

    __tablename__ = "registrations"

    # ------------------------------------------------------------------
    # Primary Key
    # ------------------------------------------------------------------

    registration_id: Mapped[int] = mapped_column(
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

    # ------------------------------------------------------------------
    # Registration Information
    # ------------------------------------------------------------------

    registration_number: Mapped[str] = mapped_column(
        String(30),
        unique=True,
        nullable=False,
    )

    status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        default="PENDING_PAYMENT",
        server_default="PENDING_PAYMENT",
    )

    # ------------------------------------------------------------------
    # Registration Timestamps
    # ------------------------------------------------------------------

    registered_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    cancelled_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    # ------------------------------------------------------------------
    # Payment Information
    # ------------------------------------------------------------------

    total_amount: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
        default=0,
        server_default="0",
    )