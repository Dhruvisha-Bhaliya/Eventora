# Eventora

Eventora is a full-stack event management platform for attendees and organizers. It includes event discovery, registration, payments, interests and recommendations, ticket/QR attendance, notifications, announcements, support, reporting, and organizer administration.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite 8, React Router 7, Axios, Recharts, Lucide React, SweetAlert2 |
| Backend | Python, FastAPI, SQLAlchemy 2, Pydantic 2, Uvicorn |
| Database | PostgreSQL |
| Authentication | JWT (`python-jose`) and bcrypt/passlib |
| QR/Attendance | `html5-qrcode` and `qrcode.react` |
| Payments | Razorpay package; payment endpoints may run in mock-payment mode |

## Features

- Public event discovery and event details
- Attendee and organizer account authentication
- Event registration and event-specific custom fields
- Interests, favorites, and event recommendations
- Ticket/entry-pass data and QR check-in
- Event attendance settings and check-in cutoffs
- Payments and cancellation/refund workflows
- Event waitlists
- In-app notifications
- Organizer Event Pulse announcements
- Contact, feedback, and support workflows
- Organizer dashboard, participants, reports, and activity logs

## Project Structure

```text
Eventora/
├── backend/
│   ├── app/
│   │   ├── core/           # Authentication/security helpers
│   │   ├── models/         # SQLAlchemy models
│   │   ├── routers/        # Public, attendee, and admin API routes
│   │   ├── schemas/        # Pydantic schemas
│   │   ├── services/       # Shared business logic
│   │   ├── utils/          # Backend utilities
│   │   └── main.py         # FastAPI application entry point
│   ├── uploads/            # Uploaded images
│   └── requirements.txt
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── layouts/
│       ├── pages/
│       ├── services/
│       ├── styles/
│       └── utils/
└── eventora_documentation.pdf
```

## Module Guide

### Authentication and Authorization

Handles account registration and login, password hashing, JWT creation/verification, and user-role assignment.

- Backend: `backend/app/routers/auth.py`, `backend/app/core/security.py`, `backend/app/services/auth_service.py`
- Frontend: `frontend/src/pages/auth/`
- Main model/schema: `backend/app/models/users.py`, `backend/app/schemas/user.py`

### Events and Public Discovery

Provides event listing/details and public event browsing. Events can include categories, images, sessions, speakers, schedule information, and view tracking.

- Backend: `backend/app/routers/admin/public_events.py`, `backend/app/routers/admin/adminEventRouter.py`
- Frontend: `frontend/src/pages/user/HomePage.jsx`, `frontend/src/pages/user/EventPage.jsx`
- Models: `events.py`, `categories.py`, `event_images.py`, `event_views.py`

### Categories

Creates, updates, lists, and assigns event categories.

- Backend: `backend/app/routers/admin/admin_categories.py`
- Frontend: `frontend/src/pages/admin/ManageCategories.jsx`
- Model: `backend/app/models/categories.py`

### Event Sessions

Manages event schedules and session records.

- Backend: `backend/app/routers/admin/event_sessions.py`
- Frontend: `frontend/src/pages/admin/EventSessions/`
- Models: `event_sessions.py`, `session_speaker.py`

### Speakers

Manages speaker profiles and associates speakers with events or sessions.

- Backend: `backend/app/routers/admin/admin_speaker.py`
- Frontend: `frontend/src/pages/admin/ManageSpeaker.jsx`
- Models: `speaker.py`, `event_speaker.py`, `session_speaker.py`

### Registrations and Custom Fields

Handles attendee registrations and event-specific registration forms.

- Backend: `backend/app/routers/registrations.py`, `backend/app/routers/admin/event_custom_fields.py`
- Frontend: `frontend/src/pages/registrations/EventRegistration.jsx`, `frontend/src/pages/admin/EventCustomFields.jsx`
- Models: `registrations.py`, `event_custom_fields.py`, `registration_field_values.py`

### Tickets and Entry Passes

Retrieves/associates tickets with registrations and supplies QR entry-pass information.

- Backend: `backend/app/routers/tickets.py`
- Frontend: `frontend/src/pages/user/MyRegistration.jsx`
- Model: `backend/app/models/tickets.py`

### Payments

Provides paid-event checkout/payment records and cancellation/refund-related workflows. The current environment may use mock payments; the Razorpay dependency is present but payment behavior should be verified against the selected environment configuration.

- Backend: `backend/app/routers/payment.py`, `backend/app/services/payment_service.py`
- Frontend: `frontend/src/pages/user/PaymentCheckout.jsx`
- Models: `payments.py`, `refunds.py`

### Waitlist

Supports joining, viewing, and organizer management of event waitlists.

- Backend: `backend/app/routers/waitlist.py`, `backend/app/services/waitlist_service.py`
- Frontend: `frontend/src/pages/admin/WaitlistManagement.jsx`
- Model: `waitlist_entries.py`

### Attendance and QR Check-In

Manages attendance settings, check-in cutoffs/codes, event QR and attendee entry-pass scanning, registration validation, and duplicate-check-in prevention.

- Backend: `backend/app/routers/attendance.py`
- Frontend: `frontend/src/pages/admin/Attendance.jsx`, `frontend/src/pages/user/AttendeeAttendanceScanner.jsx`
- Models: `attendance.py`, `event_attendance_settings.py`, `event_attendance_cutoffs.py`, `event_check_in_codes.py`

### Interests and Recommendations

Stores attendee interests and produces recommended events.

- Backend: `backend/app/routers/interests.py`, `backend/app/services/recommendation.py`
- Frontend: `frontend/src/pages/user/interests/`
- Models: `user_interests.py`

### Profile and Favorites

Provides profile information/updates, profile image handling, and saved/favorite events.

- Backend: `backend/app/routers/profile.py`
- Frontend: `frontend/src/pages/user/ProfilePage.jsx`, `frontend/src/pages/user/Favourite.jsx`

### Notifications

Provides unread counts, notification opening/read/deletion, and notification refresh in signed-in organizer/attendee interfaces.

- Backend: `backend/app/routers/notifications.py`
- Frontend: `frontend/src/components/NotificationCenter.jsx`, `frontend/src/pages/admin/Notifications.jsx`
- Model: `notifications.py`

### Event Announcements

Allows organizers to publish Event Pulse updates and makes relevant updates available to attendees.

- Backend: `backend/app/routers/announcements.py`
- Frontend: `frontend/src/pages/admin/EventAnnouncements.jsx`
- Model: `event_announcements.py`

### Contact, Feedback, and Support

Handles contact messages, status tracking, feedback submission, event support, and organizer review pages.

- Backend: `backend/app/routers/contact.py`, `backend/app/routers/feedback.py`, `backend/app/routers/support.py`
- Frontend: `frontend/src/pages/user/Contact.jsx`, `frontend/src/pages/user/Feedback.jsx`, `frontend/src/pages/user/EventSupport.jsx`, organizer pages
- Models: `contact_messages.py`, `feedback.py`, `support_requests.py`

### Dashboard, Reports, and Activity Logs

Provides organizer metrics, participant/report views, and operational audit/activity logs.

- Backend: `backend/app/routers/admin/admin_dashboard.py`, `backend/app/routers/admin/activity_logs.py`
- Frontend: `frontend/src/pages/admin/Dashboard.jsx`, `frontend/src/pages/admin/Participants.jsx`, `frontend/src/pages/admin/Reports.jsx`, `frontend/src/pages/admin/ActivityLogs.jsx`
- Models/services: `activity_logs.py`, `activity_log_service.py`

## Frontend Routes

| Area | Routes |
| --- | --- |
| Public | `/`, `/events`, `/events/:eventId/register`, `/about` |
| Authentication | `/login`, `/register` |
| User account | `/profile`, `/interests`, `/recommended`, `/favourite` |
| Registration/payment | `/my-registration`, `/my-registration/attendance/scanner`, `/payment` |
| Contact/support | `/contact`, `/contact/status`, `/event-support`, `/help-center`, `/faqs`, `/feedback` |
| Legal/information | `/privacy-policy`, `/terms-of-service`, `/cookie-policy` |
| Organizer | `/admin/dashboard`, `/admin/events`, `/admin/events/create`, `/admin/participants`, `/admin/attendance`, and other `/admin/*` management pages |

## Backend API

The FastAPI entry point is `backend/app/main.py`. It creates/configures database tables, mounts `/uploads`, enables CORS, registers domain routers, and exposes a database health check at `/`.

Interactive API documentation is available at `/docs` when the backend is running.

## Environment and Configuration

Create `backend/.env` locally (do not commit real credentials):

```dotenv
DATABASE_URL=postgresql+psycopg2://USER:PASSWORD@localhost:5432/eventora_db
FRONTEND_ORIGINS=http://localhost:5173
APP_ENV=development
EVENTORA_MOCK_PAYMENTS=true
EVENTORA_CANCELLATION_CUTOFF_HOURS=24
```

Create `frontend/.env` if the API is not at `http://localhost:8000`:

```dotenv
VITE_API_BASE_URL=http://localhost:8000
```

Notes:

- `DATABASE_URL` is read by `backend/app/database.py`.
- `FRONTEND_ORIGINS` is a comma-separated CORS origin list.
- `VITE_API_BASE_URL` controls the frontend API base URL.
- Camera-based QR scanning should use HTTPS in deployment; `localhost` is usable for local testing.

## Local Setup

### 1. Backend

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The default backend URL is `http://localhost:8000`.

### 2. Frontend

```powershell
cd frontend
npm install
npm run dev
```

The default frontend URL is `http://localhost:5173`.

## Commands

| Location | Command | Purpose |
| --- | --- | --- |
| `frontend/` | `npm run dev` | Start development server |
| `frontend/` | `npm run build` | Create production build |
| `frontend/` | `npm run lint` | Run ESLint |
| `frontend/` | `npm run preview` | Preview production build |
| `backend/` | `uvicorn app.main:app --reload` | Start API in development |

## Development Notes

- Frontend and backend run as separate applications and communicate using REST APIs.
- Uploaded files are exposed through FastAPI's `/uploads` mount.
- Database entities, API schemas, frontend services, and route modules should be updated together when changing a feature.
- If `backend/.env` is already tracked by Git, remove it from tracking and rotate any credentials it contains; environment files should not contain production secrets in source control.

## Additional Documentation

See [eventora_documentation.pdf](eventora_documentation.pdf).
