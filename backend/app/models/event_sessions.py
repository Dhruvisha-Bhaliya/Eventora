from datetime import datetime

from sqlalchemy import (
    BigInteger,
    DateTime,
    ForeignKey,
    Integer,
    Text,
    String,
    UniqueConstraint,
    CheckConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class EventSession(Base):

    __tablename__ = "event_sessions"

    # ============================================================
    # SESSION ID
    # ============================================================

    session_id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
    )

    # ============================================================
    # EVENT ID
    # Database column = event_id
    # Python attribute = session_event_id
    # ============================================================

    session_event_id: Mapped[int] = mapped_column(
        "event_id",
        BigInteger,
        ForeignKey(
            "events.event_id",
            ondelete="CASCADE",
            onupdate="CASCADE",
        ),
        nullable=False,
    )

    # ============================================================
    # SESSION NAME
    # ============================================================

    session_name: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
    )

    # ============================================================
    # DESCRIPTION
    # ============================================================

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    # ============================================================
    # START DATE & TIME
    # ============================================================

    start_datetime: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    # ============================================================
    # END DATE & TIME
    # ============================================================

    end_datetime: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    # ============================================================
    # DISPLAY ORDER
    # ============================================================

    display_order: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=1,
        server_default="1",
    )

    # ============================================================
    # CREATED AT
    # ============================================================

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    # ============================================================
    # UPDATED AT
    # ============================================================

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    # ============================================================
    # CONSTRAINTS
    # ============================================================

    __table_args__ = (

        CheckConstraint(
            "LENGTH(TRIM(session_name)) > 0",
            name="chk_event_sessions_name",
        ),

        CheckConstraint(
            "end_datetime > start_datetime",
            name="chk_event_sessions_datetime",
        ),

        CheckConstraint(
            "display_order > 0",
            name="chk_event_sessions_display_order",
        ),

        UniqueConstraint(
            "event_id",
            "display_order",
            name="uq_event_session_order",
        ),
    )