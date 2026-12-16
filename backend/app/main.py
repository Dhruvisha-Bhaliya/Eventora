from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from app.database import engine, Base
import os
import time

from app.models.users import User
from app.models.categories import Category
from app.models.events import Event
from app.models.event_images import EventImage
from app.models.event_food_menu import EventFoodMenu
from app.models.user_interests import UserInterest
from app.models.speaker import Speaker
from app.models.event_speaker import EventSpeaker
from app.models.session_speaker import SessionSpeaker
from app.models.event_sessions import EventSession
from app.models.event_attendance_settings import EventAttendanceSettings
from app.models.event_attendance_cutoffs import EventAttendanceCutoff
from app.models.event_check_in_codes import EventCheckInCode
from app.models.event_views import EventView
from app.models.event_announcements import EventAnnouncement
from app.models.contact_messages import ContactMessage

from app.routers.registrations import router as registrations_router
from app.routers.auth import router as auth_router
from app.routers.admin.adminEventRouter import router as admin_events_router
from app.routers.admin.public_events import router as public_events_router
from app.routers.interests import router as interests_router
from app.routers.admin import admin_categories
from app.routers.admin.event_custom_fields import router as event_custom_fields_router
from app.routers.admin.event_sessions import router as event_sessions_router
from app.routers.tickets import router as tickets_router
from app.routers.attendance import router as attendance_router
from app.routers.admin.admin_speaker import router as event_speaker_router
from app.routers.profile import router as profile_router
from app.routers.payment import router as payments_router
from app.routers.admin.admin_dashboard import router as admin_dashboard_router
from app.routers.waitlist import router as waitlist_router
from app.routers.notifications import router as notifications_router
from app.routers.announcements import router as announcements_router
from app.routers.contact import router as contact_router
from app.routers import feedback
from app.routers import support
from app.routers.admin.activity_logs import router as activity_logs_router

app = FastAPI()


@app.middleware("http")
async def track_activity_request_duration(request, call_next):
    request.state.activity_started_at = time.perf_counter()
    return await call_next(request)

os.makedirs("uploads/profile_images", exist_ok=True)
os.makedirs("uploads/event_images", exist_ok=True)

Base.metadata.create_all(
    bind=engine
)

with engine.begin() as connection:
    connection.execute(text("""
        ALTER TABLE activity_logs
        ADD COLUMN IF NOT EXISTS request_metadata JSONB
    """))
    connection.execute(text("""
        ALTER TABLE activity_logs
        ADD COLUMN IF NOT EXISTS duration_ms INTEGER
    """))
    connection.execute(text("""
        ALTER TABLE event_attendance_cutoffs
        ADD COLUMN IF NOT EXISTS check_in_opens_at TIMESTAMPTZ
    """))
    connection.execute(text("""
        DO $$
        BEGIN
            IF NOT EXISTS (
                SELECT 1
                FROM pg_constraint
                WHERE conrelid = 'event_custom_fields'::regclass
                  AND conname = 'chk_custom_fields_type'
                  AND pg_get_constraintdef(oid) LIKE '%TEXTAREA%'
            ) THEN
                ALTER TABLE event_custom_fields
                DROP CONSTRAINT IF EXISTS chk_custom_fields_type;

                ALTER TABLE event_custom_fields
                ADD CONSTRAINT chk_custom_fields_type
                CHECK (
                    field_type IN (
                        'TEXT', 'NUMBER', 'SELECT', 'TEXTAREA', 'DATE',
                        'EMAIL', 'PHONE', 'CHECKBOX', 'RADIO'
                    )
                );
            END IF;
        END
        $$;
    """))

app.mount(
    "/uploads",
    StaticFiles(directory="uploads"),
    name="uploads"
)

frontend_origins = [
    origin.strip()
    for origin in os.getenv("FRONTEND_ORIGINS", "").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        *frontend_origins,
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(admin_events_router)
app.include_router(public_events_router)
app.include_router(interests_router)
app.include_router(admin_categories.router)
app.include_router(registrations_router)
app.include_router(event_custom_fields_router)
app.include_router(event_sessions_router)
app.include_router(tickets_router)
app.include_router(attendance_router)
app.include_router(event_speaker_router)
app.include_router(profile_router)
app.include_router(payments_router, prefix="/api")
app.include_router(admin_dashboard_router)
app.include_router(waitlist_router)
app.include_router(notifications_router)
app.include_router(announcements_router)
app.include_router(contact_router)
app.include_router(feedback.router)
app.include_router(support.router)
app.include_router(activity_logs_router)

@app.get("/")
def test_database():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        return {"message": "PostgreSQL connected successfully!"}
    except Exception as e:
        return {"error": str(e)}
