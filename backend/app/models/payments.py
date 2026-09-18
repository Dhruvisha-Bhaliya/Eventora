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


class Payment(Base):
    """
    SQLAlchemy model for the 'payments' table.
    """

    __tablename__ = "payments"

    # ------------------------------------------------------------------
    # Primary Key
    # ------------------------------------------------------------------

    payment_id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
    )

    # ------------------------------------------------------------------
    # Foreign Keys
    # ------------------------------------------------------------------

    registration_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "registrations.registration_id",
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

    event_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "events.event_id",
            ondelete="RESTRICT",
        ),
        nullable=False,
    )

    # ------------------------------------------------------------------
    # Payment Reference Information
    # ------------------------------------------------------------------

    payment_reference: Mapped[str] = mapped_column(
        String(100),
        unique=True,
        nullable=False,
    )

    gateway_transaction_id: Mapped[str | None] = mapped_column(
        String(150),
        unique=True,
        nullable=True,
    )

    # ------------------------------------------------------------------
    # Payment Details
    # ------------------------------------------------------------------

    amount: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
    )

    currency: Mapped[str] = mapped_column(
        String(3),
        nullable=False,
        default="INR",
        server_default="INR",
    )

    payment_method: Mapped[str | None] = mapped_column(
        String(30),
        nullable=True,
    )

    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="INITIATED",
        server_default="INITIATED",
    )

    # ------------------------------------------------------------------
    # Payment Timestamp
    # ------------------------------------------------------------------

    paid_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )