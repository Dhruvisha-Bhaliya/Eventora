from datetime import datetime

from sqlalchemy import (
    BigInteger,
    DateTime,
    ForeignKey,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class UserInterest(Base):
    """
    SQLAlchemy model for the 'user_interests' table.

    This table connects users with their interested categories.
    A combination of user_id and category_id must be unique.
    """

    __tablename__ = "user_interests"

    # ------------------------------------------------------------------
    # Composite Primary Key and Foreign Key: User
    # ------------------------------------------------------------------

    user_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "users.user_id",
            ondelete="CASCADE",
        ),
        primary_key=True,
        nullable=False,
    )

    # ------------------------------------------------------------------
    # Composite Primary Key and Foreign Key: Category
    # ------------------------------------------------------------------

    category_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey(
            "categories.category_id",
            ondelete="CASCADE",
        ),
        primary_key=True,
        nullable=False,
    )

    # ------------------------------------------------------------------
    # Timestamp
    # ------------------------------------------------------------------

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )