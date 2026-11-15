import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BellRing,
  CalendarDays,
  CheckCircle2,
  Megaphone,
  MessageSquareText,
  Send,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  createEventAnnouncement,
  getAdminEvents,
  getEventAnnouncements,
} from '../../services/api';
import '../../styles/admin/EventAnnouncements.css';

const formatDate = (value) => {
  if (!value) return 'Just now';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Just now'
    : date.toLocaleString([], {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
};

const EventAnnouncements = () => {
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState('');
  const [announcements, setAnnouncements] = useState([]);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingFeed, setLoadingFeed] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  const selectedEvent = useMemo(
    () => events.find((event) => String(event.event_id) === eventId),
    [events, eventId]
  );
  const publishedEvents = useMemo(
    () => events.filter((event) => event.status === 'PUBLISHED'),
    [events]
  );

  useEffect(() => {
    let active = true;
    getAdminEvents()
      .then((eventList) => {
        if (!active) return;
        const list = Array.isArray(eventList) ? eventList : [];
        setEvents(list);
        const firstPublished = list.find((event) => event.status === 'PUBLISHED');
        if (firstPublished) {
          setLoadingFeed(true);
          setEventId(String(firstPublished.event_id));
        }
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Could not load your events.');
      })
      .finally(() => {
        if (active) setLoadingEvents(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!eventId) return undefined;
    let active = true;
    getEventAnnouncements(eventId)
      .then((result) => {
        if (!active) return;
        setAnnouncements(result.announcements || []);
        setError('');
      })
      .catch((loadError) => {
        if (!active) return;
        setError(loadError.message || 'Could not load the event update feed.');
        setAnnouncements([]);
      })
      .finally(() => {
        if (active) setLoadingFeed(false);
      });
    return () => {
      active = false;
    };
  }, [eventId]);

  const handlePublish = async (event) => {
    event.preventDefault();
    if (!selectedEvent) return;
    setPublishing(true);
    setError('');
    setReceipt(null);
    try {
      const result = await createEventAnnouncement(selectedEvent.event_id, {
        title,
        message,
      });
      setAnnouncements((current) => [result, ...current]);
      setReceipt(result);
      setTitle('');
      setMessage('');
    } catch (publishError) {
      setError(publishError.message || 'Could not send this event update.');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="event-announcements-page">
      <header className="announcement-page-hero">
        <div className="announcement-hero-orbit announcement-orbit-one" />
        <div className="announcement-hero-orbit announcement-orbit-two" />
        <div className="announcement-hero-copy">
          <span className="announcement-overline">
            <Sparkles size={14} />
            EVENTORA · EVENT PULSE
          </span>
          <h1>One message. Everyone in sync.</h1>
          <p>
            Send a meaningful update directly to confirmed attendees. It lands
            in their notification bell and stays with their event details.
          </p>
          <div className="announcement-channel-pill">
            <span className="announcement-channel-pulse" />
            <span className="announcement-channel-copy">
              <small>SELECTED CHANNEL</small>
              <strong>{selectedEvent?.title || 'Choose a published event'}</strong>
            </span>
            {selectedEvent?.start_datetime && (
              <span className="announcement-channel-date">
                <CalendarDays size={13} />
                {formatDate(selectedEvent.start_datetime)}
              </span>
            )}
          </div>
        </div>
        <div className="announcement-hero-mark" aria-hidden="true">
          <div className="announcement-signal-ring">
            <div className="announcement-signal-core">
              <Megaphone size={27} />
            </div>
          </div>
          <span>LIVE SIGNAL</span>
        </div>
      </header>

      <div className="announcement-workspace">
        <section className="announcement-composer-card">
          <div className="announcement-card-heading">
            <span className="announcement-heading-icon">
              <MessageSquareText size={19} />
            </span>
            <div>
              <span className="announcement-section-kicker">COMPOSE</span>
              <h2>Broadcast an event update</h2>
            </div>
          </div>

          {loadingEvents ? (
            <p className="announcement-muted">Loading your events…</p>
          ) : publishedEvents.length === 0 ? (
            <div className="announcement-empty-state">
              <CalendarDays size={24} />
              <strong>No published events yet</strong>
              <span>Publish an event to send an attendee announcement.</span>
            </div>
          ) : (
            <>
              <label className="announcement-field">
                <span>Choose your event</span>
                <select
                  value={eventId}
                  onChange={(event) => {
                    setLoadingFeed(true);
                    setAnnouncements([]);
                    setEventId(event.target.value);
                    setReceipt(null);
                  }}
                  disabled={publishing}
                >
                  {publishedEvents.map((event) => (
                    <option key={event.event_id} value={event.event_id}>
                      {event.title}
                    </option>
                  ))}
                </select>
              </label>

              <div className="announcement-recipient-line">
                <span className="announcement-recipient-icon">
                  <Users size={15} />
                </span>
                <span>
                  Audience <strong>Confirmed attendees</strong>
                </span>
                <span className="announcement-delivery-chip">
                  <BellRing size={13} />
                  In-app alert
                </span>
              </div>

              <form className="announcement-form" onSubmit={handlePublish}>
                <label className="announcement-field">
                  <span>Update headline</span>
                  <input
                    type="text"
                    maxLength={150}
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="e.g. Venue entrance has changed"
                    required
                    minLength={3}
                  />
                </label>
                <label className="announcement-field">
                  <span>Your message</span>
                  <textarea
                    maxLength={5000}
                    rows={5}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Share the important details attendees need to know…"
                    required
                    minLength={3}
                  />
                  <small>{message.length}/5000</small>
                </label>
                {(title.trim() || message.trim()) && (
                  <div className="announcement-preview">
                    <div className="announcement-preview-label">
                      <span>ATTENDEE PREVIEW</span>
                      <span>NOT SENT</span>
                    </div>
                    <article className="announcement-preview-card">
                      <span className="announcement-preview-event">
                        <Megaphone size={13} />
                        {selectedEvent.title}
                      </span>
                      <strong>{title.trim() || 'Your update headline'}</strong>
                      <p>
                        {message.trim() ||
                          'Your announcement message will appear here.'}
                      </p>
                    </article>
                  </div>
                )}
                {error && <p className="announcement-error">{error}</p>}
                {receipt && (
                  <div className="announcement-receipt" role="status">
                    <CheckCircle2 size={18} />
                    <span>
                      Update sent to <strong>{receipt.recipient_count}</strong>{' '}
                      confirmed{' '}
                      {receipt.recipient_count === 1 ? 'attendee' : 'attendees'}.
                    </span>
                  </div>
                )}
                <button
                  className="announcement-send-button"
                  type="submit"
                  disabled={
                    publishing ||
                    !selectedEvent ||
                    title.trim().length < 3 ||
                    message.trim().length < 3
                  }
                >
                  <Send size={16} />
                  {publishing ? 'Sending update…' : 'Send event update'}
                  {!publishing && <ArrowUpRight size={16} />}
                </button>
                <p className="announcement-delivery-note">
                  Each confirmed attendee receives one notification. Your
                  announcement remains in the event update feed.
                </p>
              </form>
            </>
          )}
        </section>

        <section className="announcement-feed-card">
          <header className="announcement-feed-header">
            <div>
              <span className="announcement-section-kicker">THE SIGNAL LOG</span>
              <h2>{selectedEvent?.title || 'Your event updates'}</h2>
            </div>
            <span className="announcement-count-pill">
              {announcements.length} {announcements.length === 1 ? 'update' : 'updates'}
            </span>
          </header>

          {loadingFeed ? (
            <p className="announcement-muted">Loading event pulse…</p>
          ) : announcements.length === 0 ? (
            <div className="announcement-empty-state announcement-feed-empty">
              <Megaphone size={24} />
              <strong>The signal log is quiet</strong>
              <span>Your published updates will appear here.</span>
            </div>
          ) : (
            <div className="announcement-timeline">
              {announcements.map((announcement, index) => (
                <article
                  className="announcement-timeline-item"
                  key={announcement.announcement_id}
                  style={{ '--announcement-index': index }}
                >
                  <span className="announcement-timeline-node">
                    <span />
                  </span>
                  <div className="announcement-story-card">
                    <div className="announcement-story-top">
                      <span>
                        <Sparkles size={12} />
                        EVENT UPDATE
                      </span>
                      <time>{formatDate(announcement.created_at)}</time>
                    </div>
                    <h3>{announcement.title}</h3>
                    <p>{announcement.message}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default EventAnnouncements;
