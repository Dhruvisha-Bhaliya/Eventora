from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class FoodMenuCreate(BaseModel):
    item_name: str = Field(
        ...,
        min_length=1,
        max_length=150,
    )

    food_category: str = Field(
        ...,
        min_length=1,
        max_length=50,
    )

    description: str | None = None

    is_vegetarian: bool = False

    price: Decimal = Field(
        default=Decimal("0.00"),
        ge=0,
    )


class FoodMenuResponse(BaseModel):
    model_config = ConfigDict(
        from_attributes=True
    )

    menu_id: int
    event_id: int
    item_name: str
    food_category: str
    description: str | None = None
    is_vegetarian: bool = False
    price: Decimal


class EventImageResponse(BaseModel):
    model_config = ConfigDict(
        from_attributes=True
    )

    image_id: int
    event_id: int
    image_url: str
    display_order: int = 1


class EventCreate(BaseModel):

    category_id: int

    title: str = Field(
        ...,
        min_length=2,
        max_length=200,
    )

    description: str = Field(
        ...,
        min_length=1,
    )

    event_type: str = Field(
        ...,
        min_length=1,
        max_length=50,
    )

    banner_url: str | None = None

    start_datetime: datetime

    end_datetime: datetime

    venue_name: str | None = Field(
        default=None,
        max_length=150,
    )

    address: str | None = None

    latitude: float | None = None

    longitude: float | None = None

    capacity: int = Field(
        ...,
        gt=0,
    )

    registration_deadline: datetime

    price: Decimal = Field(
        default=Decimal("0.00"),
        ge=0,
    )

    currency: str = Field(
        default="INR",
        max_length=3,
    )

    is_paid: bool = False

    status: str = "DRAFT"

    food_menu: list[FoodMenuCreate] = Field(
        default_factory=list
    )


class EventUpdate(BaseModel):

    category_id: int | None = None

    title: str | None = Field(
        default=None,
        min_length=2,
        max_length=200,
    )

    description: str | None = Field(
        default=None,
        min_length=1,
    )

    event_type: str | None = Field(
        default=None,
        min_length=1,
        max_length=50,
    )

    banner_url: str | None = None

    start_datetime: datetime | None = None

    end_datetime: datetime | None = None

    venue_name: str | None = Field(
        default=None,
        max_length=150,
    )

    address: str | None = None

    latitude: float | None = None

    longitude: float | None = None

    capacity: int | None = Field(
        default=None,
        gt=0,
    )

    registration_deadline: datetime | None = None

    price: Decimal | None = Field(
        default=None,
        ge=0,
    )

    currency: str | None = Field(
        default="INR",
        max_length=3,
    )

    is_paid: bool | None = None

    status: str | None = None

    food_menu: list[FoodMenuCreate] | None = None


class EventResponse(BaseModel):

    model_config = ConfigDict(
        from_attributes=True
    )

    event_id: int

    organizer_id: int

    category_id: int

    title: str

    description: str

    event_type: str

    banner_url: str | None = None

    start_datetime: datetime

    end_datetime: datetime

    venue_name: str | None = None

    address: str | None = None

    latitude: float | None = None

    longitude: float | None = None

    capacity: int

    registration_deadline: datetime

    price: Decimal

    currency: str

    is_paid: bool

    status: str

    images: list[EventImageResponse] = Field(
        default_factory=list
    )

    food_menu: list[FoodMenuResponse] = Field(
        default_factory=list
    )


class EventListResponse(BaseModel):

    model_config = ConfigDict(
        from_attributes=True
    )

    event_id: int

    organizer_id: int

    category_id: int

    category_name: str

    title: str

    description: str

    event_type: str

    banner_url: str | None = None

    start_datetime: datetime

    end_datetime: datetime

    venue_name: str | None = None

    address: str | None = None

    latitude: float | None = None

    longitude: float | None = None

    capacity: int

    registration_deadline: datetime

    price: Decimal

    currency: str

    is_paid: bool

    status: str

class EventStatusUpdate(BaseModel):
    status: str