from datetime import datetime

from sqlalchemy import BigInteger, DateTime, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class EventAttendanceCutoff(Base):
    __tablename__ = "event_attendance_cutoffs"

    event_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("events.event_id", ondelete="CASCADE"),
        primary_key=True,
    )

    check_in_closes_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    check_in_opens_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
