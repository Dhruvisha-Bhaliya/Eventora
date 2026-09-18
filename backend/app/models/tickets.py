from datetime import datetime
from uuid import UUID

from sqlalchemy import (
    BigInteger,
    DateTime,
    ForeignKey,
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import UUID as PGUUID
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Ticket(Base):
    """
    SQLAlchemy model for the 'tickets' table.
    """

    __tablename__ = "tickets"

    # ------------------------------------------------------------------
    # Primary Key
    # ------------------------------------------------------------------

    ticket_id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
    )

    # ------------------------------------------------------------------
    # Foreign Key
    # ------------------------------------------------------------------

    registration_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "registrations.registration_id",
            ondelete="RESTRICT",
        ),
        unique=True,
        nullable=False,
    )

    # ------------------------------------------------------------------
    # Ticket Information
    # ------------------------------------------------------------------

    ticket_number: Mapped[str] = mapped_column(
        String(50),
        unique=True,
        nullable=False,
    )

    qr_token: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        unique=True,
        nullable=False,
    )

    ticket_url: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="ACTIVE",
        server_default="ACTIVE",
    )

    # ------------------------------------------------------------------
    # Timestamp
    # ------------------------------------------------------------------

    issued_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )