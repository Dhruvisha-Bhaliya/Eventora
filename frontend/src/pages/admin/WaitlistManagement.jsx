import { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Clock3,
  Mail,
  MapPin,
  RefreshCw,
  Search,
  Users,
} from 'lucide-react';

import { getAdminEventWaitlist, getAdminEvents } from '../../services/api';
import '../../styles/admin/WaitlistManagement.css';

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getInitials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

const WaitlistManagement = () => {
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState('');
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [queueLoading, setQueueLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const loadWaitlist = async (id) => {
    if (!id) {
      setEntries([]);
      return;
    }
    try {
      setQueueLoading(true);
      setError('');
      const data = await getAdminEventWaitlist(id);
      setEntries(Array.isArray(data) ? data : []);
    } catch (loadError) {
      setError(loadError.message || 'Failed to load the waitlist.');
    } finally {
      setQueueLoading(false);
    }
  };

  const loadEvents = async () => {
    try {
      setLoading(true);
      setError('');
      const eventList = await getAdminEvents();
      const ownedEvents = Array.isArray(eventList) ? eventList : [];
      setEvents(ownedEvents);
      const selectedId = ownedEvents.some(
        (event) => String(event.event_id) === String(eventId)
      )
        ? String(eventId)
        : String(ownedEvents[0]?.event_id || '');
      setEventId(selectedId);
      await loadWaitlist(selectedId);
    } catch (loadError) {
      setError(loadError.message || 'Failed to load your events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const initialize = async () => {
      try {
        const eventList = await getAdminEvents();
        if (!active) return;
        const ownedEvents = Array.isArray(eventList) ? eventList : [];
        setEvents(ownedEvents);
        const firstEventId = String(ownedEvents[0]?.event_id || '');
        setEventId(firstEventId);
        if (firstEventId) {
          const data = await getAdminEventWaitlist(firstEventId);
          if (active) setEntries(Array.isArray(data) ? data : []);
        }
      } catch (loadError) {
        if (active) setError(loadError.message || 'Failed to load your events.');
      } finally {
        if (active) setLoading(false);
      }
    };
    initialize();
    return () => {
      active = false;
    };
  }, []);

  const selectedEvent = events.find(
    (event) => String(event.event_id) === String(eventId)
  );
  const waitingCount = entries.filter((entry) => entry.status === 'WAITING').length;
  const offeredCount = entries.filter((entry) => entry.status === 'OFFERED').length;

  const filteredEntries = useMemo(() => {
    const query = search.trim().toLowerCase();
    return entries.filter((entry) => {
      const matchesStatus =
        statusFilter === 'ALL' || entry.status === statusFilter;
      const matchesSearch =
        !query ||
        String(entry.participant_name || '').toLowerCase().includes(query) ||
        String(entry.participant_email || '').toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [entries, search, statusFilter]);

  const handleEventChange = async (event) => {
    const selectedId = event.target.value;
    setEventId(selectedId);
    setSearch('');
    setStatusFilter('ALL');
    await loadWaitlist(selectedId);
  };

  return (
    <section className="waitlist-management">
      <header className="waitlist-management__header">
        <div>
          <span className="waitlist-management__eyebrow">EVENT OPERATIONS</span>
          <h1>Waitlist</h1>
          <p>Track who’s waiting and manage seat offers across your events.</p>
        </div>
        <button
          type="button"
          className="waitlist-management__refresh"
          onClick={loadEvents}
          disabled={loading || queueLoading}
        >
          <RefreshCw
            size={16}
            className={loading || queueLoading ? 'is-spinning' : ''}
          />
          Refresh
        </button>
      </header>

      <div className="waitlist-management__toolbar">
        <label className="waitlist-management__select">
          <span>Event</span>
          <select
            value={eventId}
            onChange={handleEventChange}
            disabled={loading || events.length === 0}
          >
            {events.length === 0 && <option value="">No events available</option>}
            {events.map((event) => (
              <option key={event.event_id} value={event.event_id}>
                {event.title}
              </option>
            ))}
          </select>
        </label>
        {selectedEvent && (
          <div className="waitlist-management__event-meta">
            {selectedEvent.start_datetime && (
              <span><CalendarDays size={15} /> {formatDate(selectedEvent.start_datetime)}</span>
            )}
            {(selectedEvent.venue_name || selectedEvent.address) && (
              <span><MapPin size={15} /> {selectedEvent.venue_name || selectedEvent.address}</span>
            )}
            {selectedEvent.capacity != null && (
              <span><Users size={15} /> Capacity {selectedEvent.capacity}</span>
            )}
          </div>
        )}
      </div>

      {error && <p className="waitlist-management__error" role="alert">{error}</p>}

      <div className="waitlist-management__stats" aria-label="Waitlist summary">
        <article className="waitlist-management__stat">
          <span className="waitlist-management__stat-icon"><Users size={18} /></span>
          <div><strong>{entries.length}</strong><span>Active entries</span></div>
        </article>
        <article className="waitlist-management__stat">
          <span className="waitlist-management__stat-icon is-waiting"><Clock3 size={18} /></span>
          <div><strong>{waitingCount}</strong><span>Waiting</span></div>
        </article>
        <article className="waitlist-management__stat">
          <span className="waitlist-management__stat-icon is-offered"><Mail size={18} /></span>
          <div><strong>{offeredCount}</strong><span>Seat offers active</span></div>
        </article>
      </div>

      <section className="waitlist-management__queue">
        <div className="waitlist-management__queue-heading">
          <div>
            <h2>Attendee queue</h2>
            <p>Members are ordered by their waitlist position.</p>
          </div>
          <span className="waitlist-management__count">
            {filteredEntries.length} {filteredEntries.length === 1 ? 'member' : 'members'}
          </span>
        </div>

        <div className="waitlist-management__filters">
          <label className="waitlist-management__search">
            <Search size={17} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name or email"
              aria-label="Search waitlist members"
            />
          </label>
          <div className="waitlist-management__filter-tabs" aria-label="Filter waitlist">
            {[
              ['ALL', 'Everyone'],
              ['WAITING', 'Waiting'],
              ['OFFERED', 'Offered'],
            ].map(([value, label]) => (
              <button
                type="button"
                key={value}
                className={statusFilter === value ? 'is-active' : ''}
                onClick={() => setStatusFilter(value)}
                aria-pressed={statusFilter === value}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {loading || queueLoading ? (
          <div className="waitlist-management__empty">
            <RefreshCw size={22} className="is-spinning" />
            <span>Loading attendee queue…</span>
          </div>
        ) : entries.length === 0 ? (
          <div className="waitlist-management__empty">
            <span className="waitlist-management__empty-icon"><Users size={24} /></span>
            <strong>No one is waiting yet</strong>
            <span>When attendees join the waitlist, they’ll appear here.</span>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="waitlist-management__empty waitlist-management__empty-compact">
            <strong>No matching attendees</strong>
            <span>Try a different search or status filter.</span>
          </div>
        ) : (
          <div className="waitlist-management__table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Queue position</th>
                  <th scope="col">Attendee</th>
                  <th scope="col">Status</th>
                  <th scope="col">Joined</th>
                  <th scope="col">Offer deadline</th>
                </tr>
              </thead>
              <tbody>
                {filteredEntries.map((entry) => (
                  <tr key={entry.waitlist_id}>
                    <td>
                      <span className="waitlist-management__position">#{entry.position}</span>
                    </td>
                    <td>
                      <div className="waitlist-management__member">
                        <span className="waitlist-management__avatar">
                          {getInitials(entry.participant_name)}
                        </span>
                        <span>
                          <strong>{entry.participant_name}</strong>
                          <small>{entry.participant_email}</small>
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className={`waitlist-management__status waitlist-management__status--${entry.status.toLowerCase()}`}>
                        <i />
                        {entry.status === 'OFFERED' ? 'Seat offered' : 'Waiting'}
                      </span>
                    </td>
                    <td>{formatDate(entry.joined_at)}</td>
                    <td>
                      {entry.offer_expires_at ? (
                        <span className="waitlist-management__expiry">
                          <Clock3 size={14} /> {formatDate(entry.offer_expires_at)}
                        </span>
                      ) : (
                        <span className="waitlist-management__not-applicable">Not offered</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
};

export default WaitlistManagement;
