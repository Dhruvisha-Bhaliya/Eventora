import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import { showErrorAlert, showSuccessToast } from "../../utils/alerts";

import {
  API_BASE_URL,
  getEventRegistrationFields,
  getMyRegistration,
  getMyTicket,
  createRegistration,
  getEventFoodMenu,
  getEventSessions,
  getMyProfile,
  updateMyProfile,
  getAuthToken,
  cancelRegistration,
  createTicket,
  getMyEventWaitlist,
  joinEventWaitlist,
  leaveEventWaitlist,
  trackEventView,
} from "../../services/api";

import "../../styles/user/EventRegistration.css";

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

const SessionTimeline = ({
  timeline,
  now,
  loading,
  error,
  selectedSessionIds,
  onToggleSession,
  currency,
}) => {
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
    <>
    <div className="ev-timeline-selection-help">
      Required sessions are included automatically. Add or remove optional sessions from this timeline.
      If you want attendees to choose between alternatives, mark those sessions optional in the organizer session settings.
    </div>
    <div className={`ev-timeline-scroll ${timeline.length > 5 ? "is-scrollable" : ""}`}>
      <ol className="ev-timeline">
      {timeline.map((s, index) => (
        <li
          key={s.session_id ?? `${s.session_name || "session"}-${index}`}
          className={`ev-tl-item ev-tl-${s.status} ${selectedSessionIds.includes(Number(s.session_id)) ? "ev-tl-selected" : ""}`}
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
              <div className="ev-tl-badges">
                <span className={`ev-tl-badge ev-tl-badge-${s.status}`}>
                  {s.status === "live" && <span className="ev-live-dot" />}
                  {s.status === "live" ? "Live now" : s.status === "ended" ? "Ended" : "Upcoming"}
                </span>
                <span className={`ev-tl-session-type ${s.is_optional ? "is-optional" : "is-required"}`}>
                  {s.is_optional ? "Optional · attendee choice" : "Required · included"}
                </span>
              </div>
            </div>

            <h3>{s.session_name || "Event Session"}</h3>
            <small className="ev-tl-date">
              {formatDate(s.start_datetime)}
              {s.venue_name ? ` - ${s.venue_name}` : ""}
            </small>
            <div className="ev-tl-registration-row">
              <span>{formatMoney(s.price, currency)}</span>
              {s.registration_open === false ? (
                <small className="ev-tl-selection-state is-closed">Registration closed</small>
              ) : s.capacity != null && Number(s.capacity_remaining) <= 0 ? (
                <small className="ev-tl-selection-state is-closed">Session full</small>
              ) : s.is_optional ? (
                <button
                  type="button"
                  className={`ev-tl-select-btn ${selectedSessionIds.includes(Number(s.session_id)) ? "is-selected" : ""}`}
                  onClick={() => onToggleSession(s)}
                >
                  {selectedSessionIds.includes(Number(s.session_id)) ? "Remove session" : "Add session"}
                </button>
              ) : (
                <small className="ev-tl-selection-state is-included">
                  <CheckCircle2 size={13} /> Included automatically
                </small>
              )}
            </div>

            {s.description && <p>{s.description}</p>}

            {s.speakers?.length > 0 && (
                <div className="ev-session-speakers">
                    <span className="ev-session-speaker-head">Speakers for this session</span>

                    <div className="ev-session-speaker-list">
                    {s.speakers.map((speaker) => (
                        <div className="ev-session-speaker" key={speaker.speaker_id}>
                        <SpeakerAvatar
                            src={speaker.profile_image_url}
                            name={speaker.full_name}
                            size="small"
                        />

                        <div className="ev-session-speaker-info">
                            <strong>{speaker.full_name}</strong>
                            {(speaker.job_title || speaker.company_name) && (
                            <small>
                                {[speaker.job_title, speaker.company_name]
                                .filter(Boolean)
                                .join(" · ")}
                            </small>
                            )}
                            {speaker.speaker_role && (
                            <small className="ev-role-tag">{speaker.speaker_role}</small>
                            )}
                        </div>
                        </div>
                    ))}
                    </div>
                </div>
                )}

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
    </div>
    </>
  );
};

/* Safe initial generator for avatars */
const getInitials = (name) => {
  if (!name) return "S";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

/* Safe Image with Graceful Initial Fallback */
const SpeakerAvatar = ({ src, name, size = "large" }) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div className={`ev-speaker-avatar-fallback ev-avatar-${size}`}>
        <span>{getInitials(name)}</span>
      </div>
    );
  }

  return (
    <img
      className={`ev-speaker-img-el ev-avatar-${size}`}
      src={resolveImage(src)}
      alt={name || "Speaker"}
      onError={() => setHasError(true)}
    />
  );
};

const SpeakerCard = ({ speaker }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const isLongBio = speaker.bio && speaker.bio.length > 180;

  return (
    <article className="ev-speaker-card">
      <div className="ev-speaker-header">
        <SpeakerAvatar
          src={speaker.profile_image_url}
          name={speaker.full_name}
          size="large"
        />

        <div className="ev-speaker-meta">
          <h3>{speaker.full_name}</h3>
          {speaker.job_title && (
            <p className="ev-speaker-title">{speaker.job_title}</p>
          )}
          {speaker.company_name && (
            <p className="ev-speaker-company">{speaker.company_name}</p>
          )}
          {speaker.speaker_role && (
            <span className="ev-speaker-role-badge">
              {speaker.speaker_role}
            </span>
          )}
        </div>
      </div>

      {speaker.bio && (
        <div className="ev-speaker-bio-container">
          <p className={`ev-speaker-bio ${isExpanded ? "is-expanded" : ""}`}>
            {speaker.bio}
          </p>
          
          {isLongBio && (
            <button
              type="button"
              className="ev-bio-toggle-btn"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? "Show less" : "Read more"}
            </button>
          )}
        </div>
      )}

      {speaker.expertise && (
        <div className="ev-speaker-expertise">
          <strong>Expertise:</strong>{" "}
          {Array.isArray(speaker.expertise)
            ? speaker.expertise.join(", ")
            : speaker.expertise}
        </div>
      )}

      {speaker.linkedin_url && (
        <a
          className="ev-speaker-linkedin"
          href={speaker.linkedin_url}
          target="_blank"
          rel="noreferrer"
        >
          LinkedIn profile →
        </a>
      )}
    </article>
  );
};

const SpeakerList = ({ speakers }) => {
  if (!speakers?.length) {
    return (
      <div className="ev-empty">
        No speakers have been added to this event yet.
      </div>
    );
  }

  return (
    <div className="ev-speaker-grid">
      {speakers.map((speaker) => (
        <SpeakerCard key={speaker.speaker_id} speaker={speaker} />
      ))}
    </div>
  );
};

/* =========================================================
   Food menu & map
========================================================= */


const FoodMenuList = ({ items, currency }) => {
  if (!items?.length) {
    return (
      <div className="ev-empty">
        No food menu items have been added to this event yet.
      </div>
    );
  }

  return (
    <div className="ev-food-list">
      {items.map((food, i) => {
        const isVeg = food.is_vegetarian === true || food.is_veg === true;

        return (
          <article
            className="ev-food-card"
            key={food.menu_id ?? `${food.item_name}-${i}`}
          >
            <div className="ev-food-card-header">
              <span className="ev-food-category">
                {food.food_category || "Main Course"}
              </span>
              <span className={`ev-veg-badge ${isVeg ? "is-veg" : "is-non-veg"}`}>
                <span className="ev-veg-dot" />
                {isVeg ? "Vegetarian" : "Non-Vegetarian"}
              </span>
            </div>

            <h3 className="ev-food-title">{food.item_name}</h3>

            {food.description && (
              <p className="ev-food-desc">{food.description}</p>
            )}

            <div className="ev-food-price">
              {formatMoney(food.price, currency)}
            </div>
          </article>
        );
      })}
    </div>
  );
};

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
  const trackedEventRef = useRef(null);
  const { eventId } = useParams();
  const navigate = useNavigate();
  const now = useNow(1000);

  const [event, setEvent] = useState(null);
  const [fields, setFields] = useState([]);
  const [capabilities, setCapabilities] = useState({});
  const [fieldValues, setFieldValues] = useState({});
  const [selectedSessionIds, setSelectedSessionIds] = useState([]);

  const [registration, setRegistration] = useState(null);
  const [ticket, setTicket] = useState(null);
  const [foodMenu, setFoodMenu] = useState([]);
  const [speakers, setSpeakers] = useState([]);

  const [sessions, setSessions] = useState([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [sessionsError, setSessionsError] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [waitlistEntry, setWaitlistEntry] = useState(null);
  const [waitlistSubmitting, setWaitlistSubmitting] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [tab, setTab] = useState("overview");

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelStep, setCancelStep] = useState("review"); // "review" | "processing" | "success"
  const [refundData, setRefundData] = useState(null);

  const [showTicketModal, setShowTicketModal] = useState(false);
  const [profile, setProfile] = useState(null);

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
      setSelectedSessionIds(
        list
          .filter((session) => !session.is_optional && session.registration_open !== false)
          .map((session) => Number(session.session_id))
      );
    } catch (e) {
      console.error("Failed to load event sessions:", e);
      setSessionsError(e?.message || "Failed to load event sessions.");
      setSessions([]);
    } finally {
      setSessionsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!getAuthToken() || profile?.role !== "ATTENDEE") return;
    if (trackedEventRef.current === eventId) return;
    trackedEventRef.current = eventId;
    trackEventView(eventId).catch((viewError) => {
      console.error("Failed to record event view:", viewError);
    });
  }, [eventId, profile?.role]);

  const loadRegistrationData = useCallback(async () => {
    setLoading(true);
    setError("");
    setEvent(null);
    setRegistration(null);
    setTicket(null);
    setSuccess(false);
    setFields([]);
    setFieldValues({});
    setSelectedSessionIds([]);
    setFoodMenu([]);
    setSpeakers([]);
    setSessions([]);
    setTab("overview");

    try {
        const pData = await getMyProfile();
        setProfile(pData);
    } catch (pErr) {
        console.error("Profile load error:", pErr);
    }

    try {
      const formData = await getEventRegistrationFields(eventId);

      setEvent(formData?.event || null);
      setWaitlistEntry(null);

      const eventFields = formData?.fields || [];
      const caps = formData?.capabilities || {};

      setFields(eventFields);
      setCapabilities(caps);

      // Event-level speakers
      setSpeakers(
        Array.isArray(formData?.speakers)
          ? formData.speakers
          : []
      );

      const initial = {};
      eventFields.forEach((f) => {
        initial[f.field_id] = "";
      });
      setFieldValues(initial);

      if (getAuthToken()) {
        try {
          const entry = await getMyEventWaitlist(eventId);
          setWaitlistEntry(entry?.on_waitlist === false ? null : entry);
        } catch (waitlistError) {
          console.error("Failed to load waitlist status:", waitlistError);
        }
      }

      // Prefer sessions returned by the registration API.
      // Fall back to the existing sessions API if not included.
      if (Array.isArray(formData?.sessions)) {
        const sessionList = [...formData.sessions].sort(
          (a, b) =>
            (toMs(a.start_datetime) ?? 0) -
              (toMs(b.start_datetime) ?? 0) ||
            Number(a.display_order ?? 1) -
              Number(b.display_order ?? 1)
        );

        setSessions(sessionList);
        setSelectedSessionIds(
          sessionList
            .filter((session) => !session.is_optional && session.registration_open !== false)
            .map((session) => Number(session.session_id))
        );
      } else {
        await loadEventSessions(eventId);
      }

      try {
        const existing = await getMyRegistration(eventId);

        if (existing?.registered) {
          setRegistration(existing);
          setSuccess(true);

          if (existing.status === "CONFIRMED") {
            try {
              // 1. Try fetching existing ticket
              const tData = await getMyTicket(existing.registration_id);
              setTicket(tData);
            } catch (ticketError) {
              // 2. If ticket doesn't exist yet, auto-create it immediately
              try {
                const res = await createTicket(existing.registration_id);
                // Unwraps { ticket: { ... } } if nested, or uses raw res
                setTicket(res?.ticket || res);
              } catch (createErr) {
                console.error("Auto ticket generation failed:", createErr);
                setTicket(null);
              }
            }
          }
        }
      } catch {
        setRegistration(null);
        setSuccess(false);
      }

      // Prefer food returned by the registration API.
      if (Array.isArray(formData?.food_menu)) {
        setFoodMenu(formData.food_menu);
      } else {
        // Fallback to the existing food-menu API.
        try {
          const foodData = await getEventFoodMenu(eventId);

          setFoodMenu(
            Array.isArray(foodData?.food_menu)
              ? foodData.food_menu
              : []
          );
        } catch (foodError) {
          console.error("Failed to load food menu:", foodError);
          setFoodMenu([]);
        }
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

      const result = await createRegistration(
        Number(eventId),
        fieldValues,
        selectedSessionIds
      );

      setRegistration({
        registered: true,
        registration_id: result.registration_id,
        registration_number: result.registration_number,
        event_id: result.event_id,
        participant_id: result.participant_id,
        status: result.status,
        total_amount: result.total_amount,
        sessions: result.sessions,
      });
      if (result.status === "PENDING_PAYMENT") {
        navigate(`/payment?registration_id=${result.registration_id}`);
        return;
      }
      setSuccess(true);
      await showSuccessToast(
        result.status === "CONFIRMED" ? "Registration confirmed!" : "Registration submitted!"
      );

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

  const handleJoinWaitlist = async () => {
    try {
      setWaitlistSubmitting(true);
      setError("");
      const entry = await joinEventWaitlist(Number(eventId));
      setWaitlistEntry(entry);
      await showSuccessToast("You joined the waitlist!");
    } catch (waitlistError) {
      setError(waitlistError?.message || "Failed to join the waitlist.");
    } finally {
      setWaitlistSubmitting(false);
    }
  };

  const handleLeaveWaitlist = async () => {
    try {
      setWaitlistSubmitting(true);
      setError("");
      await leaveEventWaitlist(Number(eventId));
      setWaitlistEntry(null);
      await showSuccessToast("You left the waitlist!");
    } catch (waitlistError) {
      setError(waitlistError?.message || "Failed to leave the waitlist.");
    } finally {
      setWaitlistSubmitting(false);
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
  const selectedSessionTotal = sessions
    .filter((session) => selectedSessionIds.includes(Number(session.session_id)))
    .reduce((total, session) => total + Number(session.price || 0), 0);
  const registrationTotal = (event.is_paid ? Number(event.price || 0) : 0) + selectedSessionTotal;
  const showPrice = registrationTotal > 0;

  const eventStart = toMs(event.start_datetime);
  const lastEnd = timeline.length ? Math.max(...timeline.map((s) => s._end || 0)) : null;
  const eventEnd = toMs(event.end_datetime) ?? (lastEnd || null);
  const eventStatus = getStatus(eventStart, eventEnd, now);
  const registrationClosed = eventStatus === "ended";

  const isPendingPayment = registration?.status === "PENDING_PAYMENT";
  const isConfirmed = registration?.status === "CONFIRMED";
  const isCancelled = registration?.status === "CANCELLED";
  const isEventFull = Number(event?.capacity_remaining) <= 0;
  const canJoinWaitlist =
    (isEventFull || /event is full/i.test(error)) && !waitlistEntry;
  const hasWaitlistOffer = waitlistEntry?.status === "OFFERED";
  const offerExpiresIn = waitlistEntry?.offer_expires_at
    ? new Date(waitlistEntry.offer_expires_at).getTime() - now
    : null;

  const tabs = [
    { id: "overview", label: "Overview", icon: <Info size={16} /> },
    { id: "schedule", label: "Timeline", icon: <ListChecks size={16} />, live: liveCount > 0, count: timeline.length },
    ...(speakers.length > 0
      ? [
          {
            id: "speakers",
            label: "Speakers",
            icon: <Users size={16} />,
            count: speakers.length,
          },
        ]
      : []),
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
                ? rsvpEvent && Number(registration.total_amount || 0) === 0
                  ? "RSVP confirmed"
                  : "You're registered"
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
        {registration.sessions?.sessions?.length > 0 && (
          <div className="ev-span-2">
            <dt>Selected sessions</dt>
            <dd>
              {registration.sessions.sessions.map((session) => session.session_name).join(", ")}
            </dd>
          </div>
        )}
      </dl>

      {isPendingPayment && (
        <>
          <button 
            type="button" 
            className="ev-btn ev-btn-warm" 
            onClick={() => navigate(`/payment?registration_id=${registration.registration_id}`)}
          >
            <CreditCard size={17} /> Pay {formatMoney(registration.total_amount, event.currency || "INR")}
          </button>
          <p className="ev-note">Your seat is confirmed only after payment is verified.</p>
        </>
      )}

      {isCancelled && (
        <>
            <button
            type="button"
            className="ev-btn ev-btn-warm"
            onClick={() => {
                navigate(
                `/payment?registration_id=${registration.registration_id}&repayment=true`
                );
            }}
            >
            <CreditCard size={17} />
            Pay Again{" "}
            {formatMoney(
                registration.total_amount,
                event.currency || "INR"
            )}
            </button>

            <p className="ev-note">
            You can repay within 24 hours of cancellation.
            </p>
        </>
        )}
      {isConfirmed && ticket && (
        <div className="ev-ticket-preview-box" style={{ marginTop: "1rem", background: "#f8fafc", padding: "1.25rem", borderRadius: "12px", border: "1px solid #e2e8f0", textAlign: "center" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", color: "#4f46e5", fontWeight: "600", fontSize: "0.85rem", marginBottom: "0.5rem" }}>
            <Ticket size={16} /> <span>{ticket.ticket_number}</span>
          </div>
          <div style={{ background: "#ffffff", padding: "10px", display: "inline-block", borderRadius: "8px", boxShadow: "0 2px 6px rgba(0,0,0,0.04)" }}>
            <QRCodeCanvas
                      value={`EVENTORA:TICKET:${ticket.qr_token}`}
                      size={135}
                      level="H"
                      includeMargin={true}
                    />
          </div>
          <small style={{ display: "block", marginTop: "8px", color: "#64748b", fontSize: "0.75rem" }}>Scan at event gates</small>
          
          <button
            type="button"
            className="ev-btn"
            style={{ marginTop: "1rem", width: "100%", background: "#4f46e5", color: "white", padding: "0.7rem", borderRadius: "8px", fontWeight: "600", border: "none", cursor: "pointer" }}
            onClick={() => setShowTicketModal(true)}
          >
            View Official Event Pass
          </button>
        </div>
      )}

      {isConfirmed && !ticket && (
        <div style={{ marginTop: "1rem", textAlign: "center", background: "#f8fafc", padding: "1.25rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
          <p style={{ color: "#64748b", fontSize: "0.85rem", marginBottom: "0.75rem" }}>
            Your registration is confirmed. Click below to load your ticket pass.
          </p>
          <button 
            type="button" 
            className="ev-btn" 
            style={{ padding: "0.6rem 1rem", fontSize: "0.85rem", background: "#4f46e5", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}
            onClick={async () => {
              try {
                const res = await createTicket(registration.registration_id);
                setTicket(res?.ticket || res);
                await showSuccessToast("Ticket loaded successfully!");
              } catch {
                try {
                  const t = await getMyTicket(registration.registration_id);
                  setTicket(t);
                  await showSuccessToast("Ticket loaded successfully!");
                } catch {
                  await showErrorAlert(
                    "Ticket unavailable",
                    "Unable to generate the ticket right now. Please refresh the page."
                  );
                }
              }
            }}
          >
            Load Ticket Pass
          </button>
        </div>
      )}

      {/* Cancellation & Refund Trigger */}
      {isConfirmed && (
        <div style={{ marginTop: "1.2rem", borderTop: "1px solid #e2e8f0", paddingTop: "1rem" }}>
          <button 
            type="button" 
            className="ev-btn" 
            style={{ background: "#fee2e2", color: "#dc2626", border: "1px solid #fca5a5" }}
            onClick={() => {
              setCancelStep("review");
              setCancelModalOpen(true);
            }}
          >
            Cancel Registration & Refund
          </button>
          <small
            style={{
                display: "block",
                textAlign: "center",
                color: "#64748b",
                fontSize: "0.75rem",
                marginTop: "4px"
            }}
            >
                Cancellation available until 24 hours before the event starts.
            </small>
        </div>
      )}

      <button type="button" className="ev-btn ev-btn-ghost" style={{ marginTop: "1rem" }} onClick={() => navigate("/events")}>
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
          {showPrice ? formatMoney(registrationTotal, event.currency || "INR") : "Free"}
        </span>
      </div>

      <AttendeeProfile />

      {waitlistEntry && (
        <section
          className={`ev-waitlist-card ${
            hasWaitlistOffer ? "ev-waitlist-card-offered" : "ev-waitlist-card-waiting"
          }`}
          role="status"
          aria-live="polite"
        >
          <div className="ev-waitlist-card-heading">
            <span className="ev-waitlist-card-icon">
              {hasWaitlistOffer ? <Ticket size={20} /> : <Clock3 size={20} />}
            </span>
            <div>
              <span className="ev-waitlist-eyebrow">
                {hasWaitlistOffer ? "Your seat is ready" : "Waitlist status"}
              </span>
              <h3>
                {hasWaitlistOffer
                  ? "You have a seat offer"
                  : `You're #${waitlistEntry.position} in line`}
              </h3>
            </div>
          </div>

          {hasWaitlistOffer ? (
            <div className="ev-waitlist-offer-details">
              <p>Complete the registration below before this offer expires.</p>
              {offerExpiresIn !== null && (
                <div className="ev-waitlist-countdown">
                  <Clock3 size={15} />
                  <span>
                    {offerExpiresIn > 0
                      ? `Offer expires in ${formatCountdown(offerExpiresIn)}`
                      : "Offer expiry is being verified"}
                  </span>
                </div>
              )}
              {waitlistEntry.offer_expires_at && (
                <small>
                  Expires {new Date(waitlistEntry.offer_expires_at).toLocaleString()}
                </small>
              )}
            </div>
          ) : (
            <>
              <p className="ev-waitlist-description">
                You’re in the queue for <strong>{event.title}</strong>. We’ll notify you
                when a seat becomes available.
              </p>
              <div className="ev-waitlist-position">
                <span className="ev-waitlist-position-number">#{waitlistEntry.position}</span>
                <span>
                  <strong>Your queue position</strong>
                  <small>Offers go to attendees in order.</small>
                </span>
              </div>
            </>
          )}
          <button
            type="button"
            className="ev-waitlist-leave"
            onClick={handleLeaveWaitlist}
            disabled={waitlistSubmitting}
          >
            {waitlistSubmitting
              ? "Updating waitlist…"
              : hasWaitlistOffer
                ? "Decline this seat offer"
                : "Leave waitlist"}
          </button>
        </section>
      )}

      {waitlistEntry?.status !== "WAITING" && (event.is_paid || selectedSessionIds.length > 0) && (
        <div className="ev-session-charge-summary">
          <strong>Registration amount</strong>
          {event.is_paid && (
            <div>
              <span>Event admission</span>
              <span>{formatMoney(event.price, event.currency || "INR")}</span>
            </div>
          )}
          {sessions
            .filter((session) => selectedSessionIds.includes(Number(session.session_id)))
            .map((session) => (
              <div key={session.session_id}>
                <span>{session.session_name}</span>
                <span>{formatMoney(session.price, event.currency || "INR")}</span>
              </div>
            ))}
          <div className="ev-session-charge-total">
            <span>Total</span>
            <span>{showPrice ? formatMoney(registrationTotal, event.currency || "INR") : "Free"}</span>
          </div>
        </div>
      )}

      {fields.length > 0 && waitlistEntry?.status !== "WAITING" && (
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
        <div className="ev-inline-error" role="alert">
          <AlertCircle size={16} />
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} aria-label="Dismiss error">
            <X size={14} />
          </button>
        </div>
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
      ) : waitlistEntry?.status === "WAITING" ? (
          <p className="ev-waitlist-form-note">
            You’re all set. We’ll let you know when a seat is available.
          </p>
        ) : canJoinWaitlist && !hasWaitlistOffer ? (
          <div className="ev-waitlist-full">
            <div>
              <strong>This event is currently full</strong>
              <span>Join the waitlist and we’ll contact you if a seat opens.</span>
            </div>
            <button
              type="button"
              className="ev-btn"
              onClick={handleJoinWaitlist}
              disabled={waitlistSubmitting}
            >
              {waitlistSubmitting ? (
                <><LoaderCircle size={17} className="ev-spin" /> Joining waitlist…</>
              ) : (
                <><Users size={17} /> Join the waitlist</>
              )}
            </button>
          </div>
        ) : (
          <>
            <button type="submit" className="ev-btn" disabled={submitting || waitlistSubmitting}>
              {submitting ? (
                <><LoaderCircle size={17} className="ev-spin" /> Processing...</>
              ) : hasWaitlistOffer ? (
                <><Ticket size={17} /> Claim your seat</>
              ) : showPrice ? (
              <><CreditCard size={17} /> Register and pay</>
            ) : rsvpEvent ? (
              <><CalendarCheck size={17} /> Confirm RSVP</>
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
                  selectedSessionIds={selectedSessionIds}
                  onToggleSession={(session) => {
                    if (session.registration_open === false
                      || (session.capacity != null && Number(session.capacity_remaining) <= 0)) return;
                    setSelectedSessionIds((previous) => (
                      previous.includes(Number(session.session_id))
                        ? previous.filter((id) => Number(id) !== Number(session.session_id))
                        : [...previous, Number(session.session_id)]
                    ));
                  }}
                  currency={event.currency || "INR"}
                />
              )}

              {tab === "speakers" && <SpeakerList speakers={speakers} />}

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
        {/* ================= CANCELLATION & REFUND MODAL ================= */}
        {cancelModalOpen && (
          <div className="ev-modal-overlay" onClick={() => setCancelModalOpen(false)}>
            <div className="ev-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "480px", padding: "2rem" }}>
              
              {cancelStep === "review" && (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                    <h2>Cancel Registration</h2>
                    <button type="button" className="ev-icon-btn" onClick={() => setCancelModalOpen(false)}>
                      <X size={18} />
                    </button>
                  </div>

                  <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", padding: "0.85rem", borderRadius: "8px", color: "#1e40af", fontSize: "0.85rem", marginBottom: "1.2rem", display: "flex", gap: "0.5rem" }}>
                    <Info size={18} style={{ flexShrink: 0 }} />
                    <span>Cancellation is available until 24 hours before the event starts.</span>
                  </div>

                  <div className="ev-receipt-summary" style={{ background: "#f8fafc", padding: "1rem", borderRadius: "8px", marginBottom: "1.5rem" }}>
                    <div className="ev-receipt-row" style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem", fontSize: "0.9rem" }}>
                      <span>Registration Number</span>
                      <strong>{registration.registration_number}</strong>
                    </div>
                    <div className="ev-receipt-row" style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem", fontSize: "0.9rem" }}>
                      <span>Refund Amount</span>
                      <strong style={{ color: "#16a34a" }}>{formatMoney(registration.total_amount, event.currency || "INR")}</strong>
                    </div>
                    <div className="ev-receipt-row" style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}>
                      <span>Refund Policy</span>
                      <span className="ev-badge-success" style={{ background: "#dcfce7", color: "#15803d", padding: "0.1rem 0.5rem", borderRadius: "4px", fontSize: "0.75rem", fontWeight: "700" }}> Until 24 Hours Before Event</span>
                    </div>
                  </div>

                  <button 
                    type="button" 
                    className="ev-primary-btn" 
                    style={{ background: "#dc2626", width: "100%", padding: "0.75rem", borderRadius: "8px", color: "white", fontWeight: "600", border: "none", cursor: "pointer" }}
                    
                        onClick={async () => {
                        try {
                            setCancelStep("processing");

                            // Call the backend cancellation/refund endpoint.
                            const response = await cancelRegistration(
                            registration.registration_id
                            );

                            // Support either a direct response or a nested response.
                            const result = response?.data ?? response ?? {};
                            const refund = result?.refund ?? result?.refund_data ?? {};

                            const refundStatus =
                            refund.refund_status ??
                            refund.status ??
                            result.refund_status ??
                            result.status ??
                            "PENDING";

                            // Display only the reference and status returned by the backend.
                            setRefundData({
                            refund_reference:
                                refund.refund_reference ??
                                refund.reference_number ??
                                result.refund_reference ??
                                result.reference_number ??
                                null,

                            amount:
                                refund.refund_amount ??
                                refund.amount ??
                                result.refund_amount ??
                                result.refund_amount_total ??
                                registration.total_amount,

                            status: refundStatus,

                            timestamp:
                                refund.processed_at ??
                                refund.requested_at ??
                                refund.refunded_at ??
                                refund.created_at ??
                                result.processed_at ??
                                result.requested_at ??
                                result.refunded_at ??
                                result.created_at ??
                                null,
                            });

                            setCancelStep("success");
                            await showSuccessToast("Cancellation submitted successfully!");
                        } catch (err) {
                            console.error("Cancellation/refund failed:", err);

                            await showErrorAlert(
                              "Cancellation failed",
                              err?.response?.data?.detail ||
                              err?.response?.data?.message ||
                              err?.message ||
                              "Please try again."
                            );

                            setCancelStep("review");
                        }
                        }}

                  >
                    Confirm Cancellation & Request Refund
                  </button>
                </>
              )}

              {cancelStep === "processing" && (
                <div style={{ textAlign: "center", padding: "2rem 0" }}>
                  <LoaderCircle className="ev-spin" size={54} style={{ color: "#4f46e5", margin: "0 auto 1rem auto" }} />
                  <h2>Processing Cancellation</h2>
                  <p style={{ color: "#64748b", fontSize: "0.9rem" }}>Your request is being processed. Please do not close this window.</p>
                  <div style={{ display: "flex", justifyContent: "center", gap: "1rem", marginTop: "1.5rem", fontSize: "0.8rem", color: "#64748b" }}>
                    <span style={{ color: "#16a34a", fontWeight: "600" }}>✓ Request Submitted</span> → 
                    <span style={{ color: "#4f46e5", fontWeight: "600" }}>⟳ Processing</span> → 
                    <span>Refunded</span>
                  </div>
                </div>
              )}

              {cancelStep === "success" && (
                <div style={{ textAlign: "center", padding: "1rem 0" }}>
                  <div className="ev-success-icon-badge" style={{ width: "56px", height: "56px", background: "#dcfce7", color: "#16a34a", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem auto" }}>
                    <CheckCircle2 size={32} />
                  </div>
                  <h2>Cancellation Successful</h2>
                  <p style={{ color: "#64748b", fontSize: "0.85rem", marginBottom: "1.5rem" }}>Your registration has been cancelled and the simulated refund has been processed.</p>

                  <div className="ev-receipt-summary" style={{ background: "#f8fafc", padding: "1rem", borderRadius: "8px", textAlign: "left", marginBottom: "1.5rem" }}>
                    <div className="ev-receipt-row" style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem", fontSize: "0.875rem" }}>
                      <span>Refund Amount</span>
                      <strong>{refundData?.amount}</strong>
                    </div>
                    <div className="ev-receipt-row" style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem", fontSize: "0.875rem" }}>
                      <span>Refund Reference</span>
                      <strong style={{ color: "#4f46e5" }}>{refundData?.refund_reference}</strong>
                    </div>
                    <div className="ev-receipt-row" style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem", fontSize: "0.875rem" }}>
                      <span>Refund Status</span>
                      <span className="ev-badge-success" style={{ background: "#dcfce7", color: "#15803d", padding: "0.1rem 0.5rem", borderRadius: "4px", fontSize: "0.75rem", fontWeight: "700" }}> {refundData?.status || "UNKNOWN"}</span>
                    </div>
                    <div className="ev-receipt-row" style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem" }}>
                      <span>Refunded At</span>
                      <small style={{ color: "#64748b" }}>{refundData?.timestamp}</small>
                    </div>
                  </div>

                  <button 
                    type="button" 
                    className="ev-primary-btn" 
                    style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", background: "#4f46e5", color: "white", fontWeight: "600", border: "none", cursor: "pointer" }}
                    onClick={() => {
                        setRegistration((prev) =>
                            prev
                            ? {
                                ...prev,
                                status: "CANCELLED"
                                }
                            : prev
                        );

                        setTicket(null);
                        setCancelModalOpen(false);
                        setCancelStep("review");
                    }}
                  >
                    Back to Event
                  </button>
                </div>
              )}

            </div>
          </div>
        )}

       {/* ================= PERFECT TICKET PASS MODAL ================= */}
        {showTicketModal && ticket && (
          <div className="ev-modal-overlay" onClick={() => setShowTicketModal(false)} style={{ backdropFilter: "blur(8px)", zIndex: 1000 }}>
            <div className="ev-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "880px", width: "95%", padding: "1.75rem", borderRadius: "20px", background: "#ffffff", boxShadow: "0 25px 60px rgba(0,0,0,0.2)" }}>
              
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#4f46e5", fontWeight: "700", fontSize: "1.05rem" }}>
                  <Ticket size={20} /> <span>Eventora Official Pass</span>
                </div>
                <button type="button" className="ev-icon-btn" onClick={() => setShowTicketModal(false)} style={{ width: "34px", height: "34px" }}>
                  <X size={18} />
                </button>
              </div>

              {/* Ticket Pass Container */}
              <div id="printable-ticket-pass" className="tkt-container">
                <div className="tkt-notch-top" />
                <div className="tkt-notch-bottom" />

                {/* Left Brand Banner */}
                <div className="tkt-left-banner">
                  <div className="tkt-brand-logo">
                    <div className="tkt-brand-icon">
                      <CalendarDays size={26} color="#ffffff" />
                    </div>
                    <span className="tkt-brand-name">Eventora</span>
                    <span className="tkt-brand-tagline">CONNECT | LEARN | GROW</span>
                  </div>

                  <div className="tkt-slogan">
                    More Events<br />
                    Bigger Dreams
                  </div>
                </div>

                {/* Center Content */}
                <div className="tkt-center-content">
                  <div>
                    <div className="tkt-header-row">
                      <span style={{ fontSize: "0.7rem", fontWeight: "700", letterSpacing: "1px", color: "#64748b" }}>
                        EVENT TICKET
                      </span>
                      <span className="tkt-event-category">
                        {formatEventType(event.event_type)}
                      </span>
                    </div>

                    <h1 className="tkt-event-title">{event.title}</h1>
                    <p className="tkt-event-desc">
                      {event.description ? (event.description.substring(0, 90) + "...") : "Join us for an immersive experience with industry leaders and experts."}
                    </p>

                    <div className="tkt-info-grid">
                      <div className="tkt-info-block">
                        <CalendarDays className="tkt-info-icon" size={18} />
                        <div className="tkt-info-text">
                          <span>Date</span>
                          <strong>{formatDate(event.start_datetime)}</strong>
                        </div>
                      </div>

                      <div className="tkt-info-block">
                        <Clock3 className="tkt-info-icon" size={18} />
                        <div className="tkt-info-text">
                          <span>Time</span>
                          <strong>
                            {formatTime(event.start_datetime) || "10:00 AM"}
                            {event.end_datetime ? ` – ${formatTime(event.end_datetime)}` : ""}
                          </strong>
                        </div>
                      </div>

                      <div className="tkt-info-block">
                        <MapPin className="tkt-info-icon" size={18} />
                        <div className="tkt-info-text">
                          <span>Venue</span>
                          <strong>{event.venue_name || "DevHub Ahmedabad"}</strong>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Single Clean Details Strip */}
                  <div>
                    <div className="tkt-bottom-strip">
                      <div className="tkt-holder-item">
                        <span>Ticket Holder</span>
                        <strong>{profile?.full_name || "Jay Kishan"}</strong>
                      </div>
                      <div className="tkt-holder-item">
                        <span>Ticket Type</span>
                        <strong>{event.is_paid ? "General Admission" : "Free Pass"}</strong>
                      </div>
                      <div className="tkt-holder-item">
                        <span>Ticket No.</span>
                        <strong style={{ fontFamily: "monospace" }}>{ticket.ticket_number}</strong>
                      </div>
                    </div>

                    <div className="tkt-footer-note">
                      Thank you for being a part of our event!
                    </div>
                  </div>
                </div>

                {/* Perforation Line */}
                <div className="tkt-perforation" />

                {/* Right Scannable Stub */}
                <div className="tkt-right-stub">
                  <div className="tkt-qr-box">
                    <QRCodeCanvas
                      value={`EVENTORA:TICKET:${ticket.qr_token}`}
                      size={125}
                      level="H"
                      includeMargin={false}
                    />
                  </div>
                  <div className="tkt-qr-label">Scan for Entry</div>
                  <small style={{ color: "#64748b", fontSize: "0.7rem", marginTop: "4px" }}>Present at Gate</small>
                </div>

              </div>

              {/* Action Buttons */}
              <div style={{ display: "flex", gap: "1rem", marginTop: "1.25rem" }}>
                <button
                  type="button"
                  className="ev-btn"
                  style={{ flex: 1, background: "#f1f5f9", color: "#334155", border: "1px solid #cbd5e1", padding: "0.75rem", borderRadius: "10px", fontWeight: "600", fontSize: "0.9rem", cursor: "pointer" }}
                  onClick={() => setShowTicketModal(false)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="ev-primary-btn"
                  style={{ flex: 1, background: "#4f46e5", color: "white", border: "none", padding: "0.75rem", borderRadius: "10px", fontWeight: "600", fontSize: "0.9rem", cursor: "pointer" }}
                  onClick={() => window.print()}
                >
                  Download / Print Ticket
                </button>
              </div>

            </div>
          </div>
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