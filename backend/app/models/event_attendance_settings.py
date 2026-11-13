from sqlalchemy import BigInteger, Boolean, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class EventAttendanceSettings(Base):
    __tablename__ = "event_attendance_settings"

    event_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("events.event_id", ondelete="CASCADE"),
        primary_key=True,
    )

    enabled: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
        server_default="false",
    )
