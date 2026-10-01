from decimal import Decimal

from sqlalchemy import BigInteger, Boolean, ForeignKey, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class EventFoodMenu(Base):
    """
    SQLAlchemy model for the 'event_food_menu' table.
    """

    __tablename__ = "event_food_menu"

    menu_id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
    )

    event_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("events.event_id"),
        nullable=False,
    )

    item_name: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
    )

    food_category: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )


    is_vegetarian: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
    )


    price: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
    )