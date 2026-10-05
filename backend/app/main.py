from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from app.database import engine, Base
import os

from app.models.users import User
from app.models.categories import Category
from app.models.events import Event
from app.models.event_images import EventImage
from app.models.event_food_menu import EventFoodMenu
from app.models.user_interests import UserInterest

from app.routers.auth import router as auth_router
from app.routers.admin.adminEventRouter import router as admin_events_router
from app.routers.admin.public_events import router as public_events_router
from app.routers.interests import router as interests_router
from app.routers.admin import admin_categories

app = FastAPI()

os.makedirs("uploads/profile_images", exist_ok=True)
os.makedirs("uploads/event_images", exist_ok=True)

Base.metadata.create_all(
    bind=engine
)

app.mount(
    "/uploads",
    StaticFiles(directory="uploads"),
    name="uploads"
)

# Enable CORS for frontend development servers
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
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

@app.get("/")
def test_database():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        return {"message": "PostgreSQL connected successfully!"}
    except Exception as e:
        return {"error": str(e)}
