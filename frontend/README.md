# React + Vite

## Mobile attendee check-in

Organizers enable attendance and display the rotating event QR from the
Attendance page. Attendees open **My Registrations** on their own phone and can
scan either that event QR or their own `EVENTORA:TICKET:` entry-pass QR. The
backend verifies that the attendee is signed in, has a confirmed registration
for the selected event, and has not already checked in. For each event, the
organizer sets a separate check-in closing time; it defaults to the scheduled
event end, and the backend rejects check-ins after that cutoff. Camera access
requires HTTPS (except when testing on the same device via `localhost`). Set
`VITE_API_BASE_URL` to the reachable backend URL when building the frontend
(use HTTPS for deployment), and set `FRONTEND_ORIGINS` in the backend
environment to the frontend origin (for example,
`https://events.example.com`). For local development, the API defaults to
`http://localhost:8000`.

## In-app notifications

The organizer and attendee headers have a notification bell with unread counts,
new-notification popups, and a list where notifications can be opened, marked
read, or deleted. Registration, payment, waitlist, attendance, and organizer
event-creation activity can appear there. Attendees who open an event's
registration page at least twice without registering receive reminders 6 hours
and 1 hour before its registration deadline. The notification center refreshes
while the user is signed in and the app is open.

## Event Pulse announcements

Organizers can open **Event Pulse** in the dashboard to publish an update for
one of their published events. Each update is saved in `event_announcements`,
sent to confirmed attendees through their notification bell, and shown in the
event's **My Registrations** details. Only the event's organizer can publish
updates, and attendees must have a confirmed registration to read the event
update feed.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
