import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import {
  UserRound,
  Pencil,
  Save,
  X,
  MapPin,
  CalendarDays,
  Clock3,
  CreditCard,
  CheckCircle2,
  Ticket,
  Utensils,
  ArrowLeft,
  LoaderCircle,
  AlertCircle,
  CalendarCheck,
  Radio,
  Info,
  ListChecks,
  Users,
  Flag,
} from "lucide-react";

import MainLayout from "../../layouts/user/MainLayout";

import {
  getEventRegistrationFields,
  getMyRegistration,
  getMyTicket,
  createRegistration,
  getEventFoodMenu,
  getEventSessions,
  getMyProfile,
  updateMyProfile,
  getAuthToken,
} from "../../services/api";

import "../../styles/user/EventRegistration.css";

const API_BASE_URL = "http://localhost:8000";

/* =========================================================
   Helpers
========================================================= */

const toMs = (value) => {
  if (!value) return null;
  const t = new Date(value).getTime();
  return Number.isNaN(t) ? null : t;
};

const formatDate = (value) => {
  const t = toMs(value);
  if (t === null) return "Not specified";
  return new Date(t).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/* 12-hour time, e.g. 09:30 AM */
const formatTime = (value) => {
  const t = toMs(value);
  if (t === null) return "";
  return new Date(t).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const formatEventType = (type) =>
  !type
    ? "Event"
    : String(type)
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase());

const formatMoney = (amount, currency = "INR") =>
  `${currency} ${Number(amount || 0).toFixed(2)}`;

const pad = (n) => String(n).padStart(2, "0");

const formatCountdown = (ms) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(total / 86400);
  const h = Math.floor((total % 86400) / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;

  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${pad(m)}m ${pad(s)}s`;
  return `${m}m ${pad(s)}s`;
};

const clamp = (n, min = 0, max = 100) => Math.min(max, Math.max(min, n));

const getStatus = (start, end, now) => {
  if (start === null) return "unknown";
  if (now < start) return "upcoming";
  if (end !== null && now >= end) return "ended";
  return "live";
};

/* Live clock: re-renders the page every second. */
const useNow = (interval = 1000) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(id);
  }, [interval]);

  return now;
};

/* Add start / end / status / progress to every session. */
const buildTimeline = (sessions, event, now) => {
  const eventEnd = toMs(event?.end_datetime);

  return sessions.map((session, index) => {
    const start = toMs(session.start_datetime);
    let end = toMs(session.end_datetime);

    if (end === null) {
      const next = sessions[index + 1];
      end = toMs(next?.start_datetime) ?? eventEnd ?? (start ? start + 3600000 : null);
    }

    const status = getStatus(start, end, now);
    const progress =
      status === "ended"
        ? 100
        : status === "live" && end > start
          ? clamp(((now - start) / (end - start)) * 100)
          : 0;

    return { ...session, _start: start, _end: end, status, progress };
  });
};

/* =========================================================
   Banner
========================================================= */

const resolveImage = (url) =>
  /^https?:\/\//i.test(url)
    ? url
    : `${API_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;

/* =========================================================
   Compact attendee profile
========================================================= */

const AttendeeProfile = () => {
  const [profile, setProfile] = useState({ full_name: "", email: "", phone: "" });
  const [saved, setSaved] = useState(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const data = await getMyProfile();
        if (!active) return;
        const n = {
          full_name: data?.full_name || "",
          email: data?.email || "",
          phone: data?.phone || "",
        };
        setProfile(n);
        setSaved(n);
      } catch (e) {
        if (active) setError(e?.message || "Unable to load attendee details.");
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) =>
    setProfile((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleCancel = () => {
    if (saved) setProfile({ ...saved });
    setEditing(false);
    setError("");
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!profile.full_name.trim()) return setError("Please enter your full name.");
    if (!profile.email.trim()) return setError("Please enter your email address.");

    try {
      setSaving(true);
      setError("");

      const result = await updateMyProfile({
        full_name: profile.full_name.trim(),
        email: profile.email.trim(),
        phone: profile.phone.trim(),
      });

      const u = result?.profile || result;
      const n = {
        full_name: u?.full_name || profile.full_name.trim(),
        email: u?.email || profile.email.trim(),
        phone: u?.phone ?? profile.phone.trim(),
      };

      setProfile(n);
      setSaved(n);
      setEditing(false);
    } catch (err) {
      setError(err?.message || "Unable to save your profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="ev-profile ev-profile-loading">
        <LoaderCircle className="ev-spin" size={18} />
        <span>Loading your details...</span>
      </div>
    );
  }

  const initial = (saved?.full_name || "?").trim().charAt(0).toUpperCase();

  return (
    <div className="ev-profile">
      {!editing ? (
        <div className="ev-profile-row">
          <span className="ev-avatar">{saved ? initial : <UserRound size={18} />}</span>

          <div className="ev-profile-text">
            {saved ? (
              <>
                <strong>{saved.full_name}</strong>
                <span>{saved.email}</span>
                {saved.phone && <span>{saved.phone}</span>}
              </>
            ) : (
              <span>Sign in as an attendee to continue.</span>
            )}
          </div>

          {saved && (
            <button
              type="button"
              className="ev-icon-btn"
              onClick={() => setEditing(true)}
              aria-label="Edit attendee details"
              title="Edit details"
            >
              <Pencil size={15} />
            </button>
          )}
        </div>
      ) : (
        <form className="ev-profile-form" onSubmit={handleSave}>
          <input
            name="full_name"
            value={profile.full_name}
            onChange={handleChange}
            placeholder="Full name"
            autoComplete="name"
            maxLength={150}
            disabled={saving}
            required
          />
          <input
            name="email"
            type="email"
            value={profile.email}
            onChange={handleChange}
            placeholder="Email address"
            autoComplete="email"
            disabled={saving}
            required
          />
          <input
            name="phone"
            type="tel"
            value={profile.phone}
            onChange={handleChange}
            placeholder="Phone number"
            autoComplete="tel"
            maxLength={20}
            disabled={saving}
          />

          <div className="ev-profile-actions">
            <button
              type="submit"
              className="ev-icon-btn ev-icon-save"
              disabled={saving}
              aria-label="Save changes"
              title="Save changes"
            >
              {saving ? <LoaderCircle className="ev-spin" size={16} /> : <Save size={16} />}
            </button>
            <button
              type="button"
              className="ev-icon-btn ev-icon-cancel"
              onClick={handleCancel}
              disabled={saving}
              aria-label="Cancel"
              title="Cancel"
            >
              <X size={16} />
            </button>
          </div>
        </form>
      )}

      {error && (
        <p className="ev-inline-error" role="alert">
          <AlertCircle size={14} /> {error}
        </p>
      )}
    </div>
  );
};

/* =========================================================
   Live status strip (shown inside the hero)
========================================================= */

const splitCountdown = (ms) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    d: Math.floor(total / 86400),
    h: Math.floor((total % 86400) / 3600),
    m: Math.floor((total % 3600) / 60),
    s: total % 60,
  };
};

const CountTiles = ({ ms }) => {
  const { d, h, m, s } = splitCountdown(ms);

  const tiles = [
    ...(d > 0 ? [{ value: d, label: d === 1 ? "day" : "days" }] : []),
    { value: pad(h), label: "hours" },
    { value: pad(m), label: "min" },
    { value: pad(s), label: "sec" },
  ];

  return (
    <div className="ev-count" role="timer" aria-live="off">
      {tiles.map((t) => (
        <div className="ev-count-tile" key={t.label}>
          <strong>{t.value}</strong>
          <span>{t.label}</span>
        </div>
      ))}
    </div>
  );
};

const LiveStrip = ({ event, timeline, now }) => {
  const start = toMs(event.start_datetime);
  const lastSessionEnd = timeline.length
    ? Math.max(...timeline.map((s) => s._end || 0))
    : null;
  const end = toMs(event.end_datetime) ?? (lastSessionEnd || null);
  const status = getStatus(start, end, now);

  if (status === "unknown") return null;

  const liveIndex = timeline.findIndex((s) => s.status === "live");
  const liveSession = liveIndex >= 0 ? timeline[liveIndex] : null;

  const overall =
    status === "live" && end && end > start
      ? clamp(((now - start) / (end - start)) * 100)
      : status === "ended"
        ? 100
        : 0;

  return (
    <div className={`ev-strip ev-strip-${status}`}>
      <div className="ev-strip-left">
        {status === "live" ? (
          <span className="ev-live-pill">
            <span className="ev-live-dot" /> LIVE
          </span>
        ) : (
          <span className="ev-strip-icon">
            {status === "ended" ? <Flag size={17} /> : <Clock3 size={17} />}
          </span>
        )}

        <div className="ev-strip-text">
          {status === "upcoming" && (
            <>
              <strong>Event starts soon</strong>
              <span>
                {formatDate(event.start_datetime)}, {formatTime(event.start_datetime)}
              </span>
            </>
          )}

          {status === "live" && (
            <>
              <strong>
                {liveSession
                  ? liveSession.session_name || "Session in progress"
                  : "Event in progress"}
              </strong>
              <span>
                {liveSession
                  ? `Session ${liveIndex + 1} of ${timeline.length}`
                  : "Happening right now"}
                {end ? `, event ends at ${formatTime(end)}` : ""}
              </span>
            </>
          )}

          {status === "ended" && (
            <>
              <strong>This event has ended</strong>
              <span>
                Finished on {formatDate(event.end_datetime || event.start_datetime)}
              </span>
            </>
          )}
        </div>
      </div>

      {status === "upcoming" && <CountTiles ms={start - now} />}
      {status === "live" && end && <CountTiles ms={end - now} />}

      {status !== "upcoming" && (
        <div className="ev-strip-bar" aria-hidden="true">
          <span style={{ width: `${overall}%` }} />
        </div>
      )}
    </div>
  );
};

/* =========================================================
   Real-time session timeline
========================================================= */

const sessionLabel = (s, now) => {
  if (s.status === "live") return `Ends in ${formatCountdown(s._end - now)}`;
  if (s.status === "upcoming") return `Starts in ${formatCountdown(s._start - now)}`;
  if (s.status === "ended") return "Finished";
  return "";
};

const SessionTimeline = ({ timeline, now, loading, error }) => {
  if (loading) {
    return (
      <div className="ev-empty">
        <LoaderCircle className="ev-spin" size={20} />
        <span>Loading sessions...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="ev-empty">
        {/log(ged)?\s?in/i.test(error)
          ? "Sign in to see the live event schedule."
          : "The schedule is unavailable right now."}
      </div>
    );
  }

  if (timeline.length === 0) {
    return <div className="ev-empty">No sessions have been added to this event yet.</div>;
  }

  return (
    <ol className="ev-timeline">
      {timeline.map((s, index) => (
        <li
          key={s.session_id ?? `${s.session_name || "session"}-${index}`}
          className={`ev-tl-item ev-tl-${s.status}`}
        >
          <div className="ev-tl-rail" aria-hidden="true">
            <span className="ev-tl-node">
              {s.status === "ended" && <CheckCircle2 size={14} />}
              {s.status === "live" && <Radio size={13} />}
            </span>
            {index < timeline.length - 1 && (
              <span className="ev-tl-line">
                <span style={{ height: `${s.progress}%` }} />
              </span>
            )}
          </div>

          <div className="ev-tl-card">
            <div className="ev-tl-top">
              <span className="ev-tl-time">
                {formatTime(s.start_datetime) || "Time TBA"}
                {s._end && s.end_datetime ? ` – ${formatTime(s.end_datetime)}` : ""}
              </span>
              <span className={`ev-tl-badge ev-tl-badge-${s.status}`}>
                {s.status === "live" && <span className="ev-live-dot" />}
                {s.status === "live" ? "Live now" : s.status === "ended" ? "Ended" : "Upcoming"}
              </span>
            </div>

            <h3>{s.session_name || "Event Session"}</h3>
            <small className="ev-tl-date">
              {formatDate(s.start_datetime)}
              {s.venue_name ? ` - ${s.venue_name}` : ""}
            </small>

            {s.description && <p>{s.description}</p>}

            {s.status === "live" && (
              <div className="ev-tl-progress">
                <div className="ev-tl-progress-bar">
                  <span style={{ width: `${s.progress}%` }} />
                </div>
                <small>{Math.round(s.progress)}% complete · {sessionLabel(s, now)}</small>
              </div>
            )}

            {s.status === "upcoming" && <small className="ev-tl-note">{sessionLabel(s, now)}</small>}
          </div>
        </li>
      ))}
    </ol>
  );
};

/* =========================================================
   Food menu & map
========================================================= */

const FoodMenuList = ({ items, currency }) => (
  <div className="ev-food-grid">
    {items.map((food, i) => (
      <article className="ev-food" key={food.menu_id ?? `${food.item_name}-${i}`}>
        <div>
          <span className="ev-food-cat">{food.food_category || "Menu"}</span>
          <h3>
            {food.is_vegetarian && <span className="ev-veg" title="Vegetarian" />}
            {food.item_name}
          </h3>
          {food.description && <p>{food.description}</p>}
        </div>
        <strong>{formatMoney(food.price, currency)}</strong>
      </article>
    ))}
  </div>
);

const MapModal = ({ event, onClose }) => {
  const lat = Number(event.latitude);
  const lng = Number(event.longitude);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  const src =
    `https://www.openstreetmap.org/export/embed.html?bbox=` +
    `${lng - 0.01},${lat - 0.01},${lng + 0.01},${lat + 0.01}` +
    `&layer=mapnik&marker=${lat},${lng}`;

  return (
    <div className="ev-modal-overlay" onClick={onClose} role="presentation">
      <div
        className="ev-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Event location map"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ev-modal-head">
          <div>
            <h2>{event.venue_name || "Event Location"}</h2>
            <p>{event.address}</p>
          </div>
          <button type="button" className="ev-icon-btn" onClick={onClose} aria-label="Close map">
            <X size={18} />
          </button>
        </div>
        <iframe title="Event location" src={src} loading="lazy" />
      </div>
    </div>
  );
};

/* =========================================================
   Main page
========================================================= */

const EventRegistration = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const now = useNow(1000);

  const [event, setEvent] = useState(null);
  const [fields, setFields] = useState([]);
  const [capabilities, setCapabilities] = useState({});
  const [fieldValues, setFieldValues] = useState({});

  const [registration, setRegistration] = useState(null);
  const [ticket, setTicket] = useState(null);
  const [foodMenu, setFoodMenu] = useState([]);

  const [sessions, setSessions] = useState([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [sessionsError, setSessionsError] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [tab, setTab] = useState("overview");

  const loadEventSessions = useCallback(async (id) => {
    setSessionsLoading(true);
    setSessionsError("");

    try {
      const data = await getEventSessions(id);

      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.sessions)
          ? data.sessions
          : Array.isArray(data?.event_sessions)
            ? data.event_sessions
            : [];

      list.sort(
        (a, b) =>
          (toMs(a.start_datetime) ?? 0) - (toMs(b.start_datetime) ?? 0) ||
          Number(a.display_order ?? 1) - Number(b.display_order ?? 1)
      );

      setSessions(list);
    } catch (e) {
      console.error("Failed to load event sessions:", e);
      setSessionsError(e?.message || "Failed to load event sessions.");
      setSessions([]);
    } finally {
      setSessionsLoading(false);
    }
  }, []);

  const loadRegistrationData = useCallback(async () => {
    setLoading(true);
    setError("");
    setEvent(null);
    setRegistration(null);
    setTicket(null);
    setSuccess(false);
    setFields([]);
    setFieldValues({});
    setFoodMenu([]);
    setSessions([]);
    setTab("overview");

    try {
      const formData = await getEventRegistrationFields(eventId);

      setEvent(formData?.event || null);

      const eventFields = formData?.fields || [];
      const caps = formData?.capabilities || {};

      setFields(eventFields);
      setCapabilities(caps);

      const initial = {};
      eventFields.forEach((f) => {
        initial[f.field_id] = "";
      });
      setFieldValues(initial);

      await loadEventSessions(eventId);

      try {
        const existing = await getMyRegistration(eventId);

        if (existing?.registered) {
          setRegistration(existing);
          setSuccess(true);

          if (caps.ticket === true && existing.status === "CONFIRMED") {
            try {
              setTicket(await getMyTicket(existing.registration_id));
            } catch (ticketError) {
              console.error("Ticket could not be loaded:", ticketError);
              setTicket(null);
            }
          }
        }
      } catch {
        setRegistration(null);
        setSuccess(false);
      }

      try {
        const foodData = await getEventFoodMenu(eventId);
        setFoodMenu(foodData?.food_menu || []);
      } catch {
        setFoodMenu([]);
      }
    } catch (loadError) {
      console.error("Failed to load registration data:", loadError);
      setError(loadError?.message || "Failed to load the registration page.");
    } finally {
      setLoading(false);
    }
  }, [eventId, loadEventSessions]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    loadRegistrationData();
  }, [loadRegistrationData]);

  const timeline = useMemo(
    () => buildTimeline(sessions, event, now),
    [sessions, event, now]
  );

  const liveCount = timeline.filter((s) => s.status === "live").length;

  const handleFieldChange = (fieldId, value) =>
    setFieldValues((prev) => ({ ...prev, [fieldId]: value }));

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!event) return;

    setError("");

    for (const field of fields) {
      if (!field.is_required) continue;
      const value = fieldValues[field.field_id];
      if (value === undefined || value === null || String(value).trim() === "") {
        setError(`Please enter ${field.field_name}.`);
        return;
      }
    }

    try {
      setSubmitting(true);

      const result = await createRegistration(Number(eventId), fieldValues);

      setRegistration({
        registered: true,
        registration_id: result.registration_id,
        registration_number: result.registration_number,
        event_id: result.event_id,
        participant_id: result.participant_id,
        status: result.status,
        total_amount: result.total_amount,
      });
      setSuccess(true);

      if (result.status === "CONFIRMED" && capabilities.ticket === true) {
        try {
          setTicket(await getMyTicket(result.registration_id));
        } catch {
          setTicket(null);
        }
      } else {
        setTicket(null);
      }

      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (submitError) {
      console.error("Registration failed:", submitError);
      setError(submitError?.message || "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const isRSVPEvent = () =>
    ["WEDDING", "BIRTHDAY", "SOCIAL"].includes(event?.event_type?.toUpperCase());

  const getFieldOptions = (field) => {
    if (!field?.options) return [];
    if (Array.isArray(field.options)) return field.options;
    if (Array.isArray(field.options.options)) return field.options.options;
    return [];
  };

  const hasCoordinates =
    event?.latitude !== null &&
    event?.latitude !== undefined &&
    event?.latitude !== "" &&
    event?.longitude !== null &&
    event?.longitude !== undefined &&
    event?.longitude !== "";

  if (loading) {
    return (
      <MainLayout>
        <div className="ev-page">
          <div className="ev-center">
            <LoaderCircle className="ev-spin" size={34} />
            <h2>Preparing your event</h2>
            <p>Loading the registration details...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!event) {
    return (
      <MainLayout>
        <div className="ev-page">
          <div className="ev-center ev-center-error">
            <AlertCircle size={32} />
            <h2>Unable to load registration</h2>
            <p>{error || "This event could not be found."}</p>
            <button type="button" className="ev-btn" onClick={() => navigate("/events")}>
              <ArrowLeft size={16} /> Browse events
            </button>
          </div>
        </div>
      </MainLayout>
    );
  }

  const isLoggedIn = Boolean(getAuthToken());
  const rsvpEvent = isRSVPEvent();
  const showPrice = !rsvpEvent && event.is_paid;

  const eventStart = toMs(event.start_datetime);
  const lastEnd = timeline.length ? Math.max(...timeline.map((s) => s._end || 0)) : null;
  const eventEnd = toMs(event.end_datetime) ?? (lastEnd || null);
  const eventStatus = getStatus(eventStart, eventEnd, now);
  const registrationClosed = eventStatus === "ended";

  const isPendingPayment = registration?.status === "PENDING_PAYMENT";
  const isConfirmed = registration?.status === "CONFIRMED";

  const tabs = [
    { id: "overview", label: "Overview", icon: <Info size={16} /> },
    { id: "schedule", label: "Timeline", icon: <ListChecks size={16} />, live: liveCount > 0, count: timeline.length },
    ...(foodMenu.length > 0 ? [{ id: "food", label: "Food", icon: <Utensils size={16} />, count: foodMenu.length }] : []),
    ...(event.address ? [{ id: "location", label: "Location", icon: <MapPin size={16} /> }] : []),
  ];

  /* ---------- Right column: success state ---------- */
  const renderRegistered = () => (
    <div className="ev-card ev-side-card">
      <div className={`ev-result ${isPendingPayment ? "ev-result-pending" : "ev-result-ok"}`}>
        <span className="ev-result-icon">
          {isPendingPayment ? <CreditCard size={22} /> : <CheckCircle2 size={24} />}
        </span>
        <div>
          <h2>
            {isPendingPayment
              ? "Payment pending"
              : isConfirmed
                ? rsvpEvent ? "RSVP confirmed" : "You're registered"
                : "Registration status"}
          </h2>
          <p>
            {isPendingPayment
              ? "Complete payment to confirm your seat."
              : isConfirmed
                ? `See you at ${event.title}.`
                : registration.status}
          </p>
        </div>
      </div>

      <dl className="ev-facts">
        <div>
          <dt>Registration no.</dt>
          <dd>{registration.registration_number || "—"}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd className={`ev-status ev-status-${String(registration.status).toLowerCase()}`}>
            {registration.status}
          </dd>
        </div>
        <div>
          <dt>Amount</dt>
          <dd>{formatMoney(registration.total_amount, event.currency || "INR")}</dd>
        </div>
      </dl>

      {isPendingPayment && (
        <>
          <button type="button" className="ev-btn ev-btn-warm" onClick={() => navigate("/payment")}>
            <CreditCard size={17} /> Pay {formatMoney(registration.total_amount, event.currency || "INR")}
          </button>
          <p className="ev-note">Your seat is confirmed only after payment is verified.</p>
        </>
      )}

      {isConfirmed && capabilities.ticket === true && ticket && (
        <div className="ev-ticket">
          <div className="ev-ticket-info">
            <span className="ev-ticket-brand">
              <Ticket size={15} /> Eventora ticket
            </span>
            <strong>{ticket.ticket_number}</strong>
            <small>
              {formatDate(event.start_datetime)} · {formatTime(event.start_datetime)}
            </small>
            {event.venue_name && <small>{event.venue_name}</small>}
          </div>
          <div className="ev-ticket-qr">
            <QRCodeCanvas
              value={`EVENTORA:TICKET:${ticket.qr_token}`}
              size={104}
              level="H"
              includeMargin
            />
            <small>Scan at entry</small>
          </div>
        </div>
      )}

      {isConfirmed && capabilities.ticket === true && !ticket && (
        <p className="ev-note">Your ticket could not be loaded. Refresh this page in a moment.</p>
      )}

      {isConfirmed && capabilities.ticket === false && !rsvpEvent && (
        <p className="ev-note">No digital ticket is needed for this event.</p>
      )}

      <button type="button" className="ev-btn ev-btn-ghost" onClick={() => navigate("/events")}>
        <ArrowLeft size={16} /> Browse more events
      </button>
    </div>
  );

  /* ---------- Right column: registration form ---------- */
  const renderForm = () => (
    <form className="ev-card ev-side-card" onSubmit={handleRegister}>
      <div className="ev-side-head">
        <h2>{rsvpEvent ? "RSVP for this event" : "Reserve your seat"}</h2>
        <span className={`ev-price ${showPrice ? "" : "ev-price-free"}`}>
          {showPrice ? formatMoney(event.price, event.currency || "INR") : "Free"}
        </span>
      </div>

      <AttendeeProfile />

      {fields.length > 0 && (
        <div className="ev-fields">
          {[...fields]
            .sort((a, b) => Number(a.display_order || 1) - Number(b.display_order || 1))
            .map((field) => {
              const value = fieldValues[field.field_id] ?? "";
              const type = String(field.field_type || "TEXT").toUpperCase();
              const options = getFieldOptions(field);
              const id = `field-${field.field_id}`;
              const inputType =
                type === "NUMBER" ? "number"
                  : type === "EMAIL" ? "email"
                    : type === "PHONE" ? "tel"
                      : type === "DATE" ? "date"
                        : "text";
              const onChange = (e) => handleFieldChange(field.field_id, e.target.value);

              return (
                <div className="ev-field" key={field.field_id}>
                  <label htmlFor={id}>
                    {field.field_name}
                    {field.is_required && <span className="ev-req">*</span>}
                  </label>

                  {type === "TEXTAREA" ? (
                    <textarea
                      id={id}
                      value={value}
                      onChange={onChange}
                      rows={2}
                      placeholder={`Enter ${field.field_name}`}
                      required={field.is_required}
                    />
                  ) : type === "SELECT" ? (
                    <select id={id} value={value} onChange={onChange} required={field.is_required}>
                      <option value="">Select {field.field_name}</option>
                      {options.map((o, i) => (
                        <option key={i} value={o}>{o}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id={id}
                      type={inputType}
                      value={value}
                      onChange={onChange}
                      placeholder={`Enter ${field.field_name}`}
                      required={field.is_required}
                    />
                  )}
                </div>
              );
            })}
        </div>
      )}

      {error && (
        <p className="ev-inline-error" role="alert">
          <AlertCircle size={14} /> {error}
          <button type="button" onClick={() => setError("")} aria-label="Dismiss error">
            <X size={14} />
          </button>
        </p>
      )}

      {!isLoggedIn ? (
        <>
          <div className="ev-closed">
            <UserRound size={16} /> Sign in as an attendee to register for this event.
          </div>
          <button type="button" className="ev-btn" onClick={() => navigate("/login")}>
            Sign in
          </button>
        </>
      ) : registrationClosed ? (
        <div className="ev-closed">
          <Flag size={16} /> Registration is closed because this event has ended.
        </div>
      ) : (
        <>
          <button type="submit" className="ev-btn" disabled={submitting}>
            {submitting ? (
              <><LoaderCircle size={17} className="ev-spin" /> Processing...</>
            ) : rsvpEvent ? (
              <><CalendarCheck size={17} /> Confirm RSVP</>
            ) : event.is_paid ? (
              <><CreditCard size={17} /> Register and pay</>
            ) : (
              <><CheckCircle2 size={17} /> Complete registration</>
            )}
          </button>

          {showPrice && (
            <p className="ev-note">Payment is handled in the next step, after registration.</p>
          )}
        </>
      )}
    </form>
  );

  return (
    <MainLayout>
      <div className="ev-page">
        {/* ---------- Hero ---------- */}
        <section className="ev-hero">
          <HeroImage url={event.banner_url} alt={event.title} />
          <div className="ev-hero-shade" />

          <div className="ev-hero-body">
            <span className="ev-chip">{formatEventType(event.event_type)}</span>
            <h1>{event.title}</h1>

            <div className="ev-hero-meta">
              <span><CalendarDays size={15} /> {formatDate(event.start_datetime)}</span>
              <span>
                <Clock3 size={15} /> {formatTime(event.start_datetime) || "TBA"}
                {event.end_datetime ? ` – ${formatTime(event.end_datetime)}` : ""}
              </span>
              {event.venue_name && <span><MapPin size={15} /> {event.venue_name}</span>}
              {event.capacity != null && <span><Users size={15} /> {event.capacity} seats</span>}
            </div>
          </div>

          <LiveStrip event={event} timeline={timeline} now={now} />
        </section>

        {/* ---------- Content ---------- */}
        <div className="ev-grid">
          <section className="ev-card ev-main">
            <div className="ev-tabs" role="tablist">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  className={`ev-tab ${tab === t.id ? "is-active" : ""}`}
                  onClick={() => setTab(t.id)}
                >
                  {t.icon}
                  <span>{t.label}</span>
                  {t.live && <span className="ev-live-dot" />}
                  {!t.live && t.count > 0 && <em>{t.count}</em>}
                </button>
              ))}
            </div>

            <div className="ev-panel" role="tabpanel">
              {tab === "overview" && (
                <div className="ev-overview">
                  {event.description ? (
                    <p className="ev-desc">{event.description}</p>
                  ) : (
                    <p className="ev-desc ev-muted">No description has been added for this event.</p>
                  )}

                  <dl className="ev-facts ev-facts-grid">
                    <div>
                      <dt>Type</dt>
                      <dd>{formatEventType(event.event_type)}</dd>
                    </div>
                    <div>
                      <dt>Capacity</dt>
                      <dd>{event.capacity ?? "Not specified"}</dd>
                    </div>
                    {event.registration_deadline && (
                      <div>
                        <dt>Register by</dt>
                        <dd>{formatDate(event.registration_deadline)}</dd>
                      </div>
                    )}
                    {event.address && (
                      <div className="ev-span-2">
                        <dt>Address</dt>
                        <dd>{event.address}</dd>
                      </div>
                    )}
                  </dl>

                  {hasCoordinates && (
                    <button type="button" className="ev-btn ev-btn-soft" onClick={() => setMapOpen(true)}>
                      <MapPin size={16} /> View on map
                    </button>
                  )}
                </div>
              )}

              {tab === "schedule" && (
                <SessionTimeline
                  timeline={timeline}
                  now={now}
                  loading={sessionsLoading}
                  error={sessionsError}
                />
              )}

              {tab === "food" && <FoodMenuList items={foodMenu} currency={event.currency} />}

              {tab === "location" && (
                <div className="ev-overview">
                  <h3 className="ev-venue">{event.venue_name || "Event venue"}</h3>
                  <p className="ev-desc">{event.address}</p>
                  {hasCoordinates && (
                    <button type="button" className="ev-btn ev-btn-soft" onClick={() => setMapOpen(true)}>
                      <MapPin size={16} /> View on map
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>

          <aside className="ev-side">
            {success && registration ? renderRegistered() : renderForm()}
          </aside>
        </div>

        {mapOpen && hasCoordinates && (
          <MapModal event={event} onClose={() => setMapOpen(false)} />
        )}
      </div>
    </MainLayout>
  );
};

/* Hero image with a graceful fallback. */
const HeroImage = ({ url, alt }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [url]);

  if (!url || failed) {
    return (
      <div className="ev-hero-fallback">
        <CalendarCheck size={42} />
      </div>
    );
  }

  return (
    <img
      className="ev-hero-img"
      src={resolveImage(url)}
      alt={alt || "Event banner"}
      loading="eager"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
};

export default EventRegistration;