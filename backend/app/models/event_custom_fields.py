from datetime import datetime

from sqlalchemy import (
    BigInteger,
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    JSON,
    String,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class EventCustomField(Base):
    """
    SQLAlchemy model for the 'event_custom_fields' table.
    """

    __tablename__ = "event_custom_fields"

    # ------------------------------------------------------------------
    # Primary Key
    # ------------------------------------------------------------------

    field_id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
    )

    # ------------------------------------------------------------------
    # Foreign Key
    # ------------------------------------------------------------------

    event_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "events.event_id",
            ondelete="CASCADE",
        ),
        nullable=False,
    )

    # ------------------------------------------------------------------
    # Custom Field Information
    # ------------------------------------------------------------------

    field_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    field_type: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )

    is_required: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
    )

    display_order: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=1,
    )

    options: Mapped[dict | None] = mapped_column(
        JSON,
        nullable=True,
    )

    # ------------------------------------------------------------------
    # Timestamp
    # ------------------------------------------------------------------

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    __table_args__ = (
        CheckConstraint(
            "field_type IN "
            "('TEXT', 'NUMBER', 'SELECT', 'TEXTAREA', 'DATE', "
            "'EMAIL', 'PHONE', 'CHECKBOX', 'RADIO')",
            name="chk_custom_fields_type",
        ),
    )