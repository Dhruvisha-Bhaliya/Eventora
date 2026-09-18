from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    BigInteger,
    DateTime,
    ForeignKey,
    Numeric,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Refund(Base):
    """
    SQLAlchemy model for the 'refunds' table.
    """

    __tablename__ = "refunds"

    # ------------------------------------------------------------------
    # Primary Key
    # ------------------------------------------------------------------

    refund_id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
    )

    # ------------------------------------------------------------------
    # Foreign Keys
    # ------------------------------------------------------------------

    payment_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "payments.payment_id",
            ondelete="RESTRICT",
        ),
        nullable=False,
    )

    registration_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "registrations.registration_id",
            ondelete="RESTRICT",
        ),
        nullable=False,
    )

    # ------------------------------------------------------------------
    # Refund Reference
    # ------------------------------------------------------------------

    refund_reference: Mapped[str | None] = mapped_column(
        String(100),
        unique=True,
        nullable=True,
    )

    # ------------------------------------------------------------------
    # Refund Details
    # ------------------------------------------------------------------

    amount: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
    )

    reason: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="REQUESTED",
        server_default="REQUESTED",
    )

    # ------------------------------------------------------------------
    # Refund Timestamps
    # ------------------------------------------------------------------

    requested_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    processed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )