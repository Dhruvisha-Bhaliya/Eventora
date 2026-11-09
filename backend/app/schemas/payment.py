
from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class PaymentInitiate(BaseModel):
    registration_id: int = Field(gt=0)
    payment_method: Literal["CARD", "UPI"]


class MockPaymentComplete(BaseModel):
    outcome: Literal["SUCCESS", "FAILED"]


class PaymentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    payment_id: int
    registration_id: int
    payment_reference: str
    amount: Decimal
    currency: str
    payment_method: str | None
    status: str
    paid_at: datetime | None
    created_at: datetime


class TicketResponse(BaseModel):
    ticket_id: int
    registration_id: int
    ticket_number: str
    qr_token: str
    status: str
