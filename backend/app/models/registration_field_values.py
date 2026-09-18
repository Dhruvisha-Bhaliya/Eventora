from sqlalchemy import (
    BigInteger,
    ForeignKey,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class RegistrationFieldValue(Base):
    """
    SQLAlchemy model for the 'registration_field_values' table.
    """

    __tablename__ = "registration_field_values"

    # ------------------------------------------------------------------
    # Primary Key
    # ------------------------------------------------------------------

    value_id: Mapped[int] = mapped_column(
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
            ondelete="CASCADE",
        ),
        nullable=False,
    )

    field_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "event_custom_fields.field_id",
            ondelete="CASCADE",
        ),
        nullable=False,
    )

    # ------------------------------------------------------------------
    # Field Value
    # ------------------------------------------------------------------

    field_value: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )