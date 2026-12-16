
from datetime import datetime
from decimal import Decimal
from typing import Literal
import re
from pydantic import BaseModel, ConfigDict, Field, model_validator


class PaymentInitiate(BaseModel):
    registration_id: int = Field(gt=0)
    payment_method: Literal["CARD", "UPI"]
    upi_id: str | None = None

    @model_validator(mode="after")
    def validate_payment_details(self):

        if self.payment_method == "UPI":

            if not self.upi_id or not self.upi_id.strip():
                raise ValueError("UPI ID is required")

            upi = self.upi_id.strip().lower()

            if "@" not in upi:
                raise ValueError("Invalid UPI ID format")

            username, handle = upi.rsplit("@", 1)

            if not username or not handle:
                raise ValueError("Please enter a valid UPI ID.")

            # Check email address
            if handle in {"gmail.com", "yahoo.com", "outlook.com", "hotmail.com"}:
                raise ValueError(
                    "Please enter a valid UPI ID, not an email address."
                )

            # Common UPI handles
            allowed_handles = {
                "okaxis",
                "okhdfcbank",
                "okicici",
                "oksbi",
                "ybl",
                "ibl",
                "axl",
                "paytm",
                "apl",
            }

            if handle not in allowed_handles:
                raise ValueError(
                    "Invalid UPI handle. Please use a supported UPI handle like @ybl, @paytm, or @okaxis."
                )

        elif self.payment_method == "CARD" and self.upi_id:
            raise ValueError("UPI ID is not required for card payment.")

        return self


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
