import React, { Fragment, useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Plus,
  Edit,
  Trash2,
  X,
  ListOrdered,
  Tag,
  Users,
  Info,
} from 'lucide-react';
import {
  getAdminEvents,
  getEventSessions,
  createEventSession,
  updateEventSession,
  deleteEventSession,
  getSpeakers,
  getSessionSpeakers,
  saveSessionSpeakers,
} from '../../../services/api';
import { showConfirmDialog, showErrorAlert, showSuccessToast } from '../../../utils/alerts';
import '../../../styles/admin/EventSessions.css';

const EMPTY_FORM = {
  session_name: '',
  description: '',
  start_datetime: '',
  end_datetime: '',
  venue_name: '',
  price: '0.00',
  is_optional: false,
  capacity: '',
  registration_open: true,
  display_order: 1,
};

const SPEAKER_ROLES = ['SPEAKER', 'HOST', 'MENTOR', 'JUDGE', 'PANELIST', 'GUEST'];
const pad = (value) => String(value).padStart(2, '0');

const toMs = (value) => {
  if (!value) return null;
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? null : time;
};

const toInputValue = (value) => {
  const time = typeof value === 'number' ? value : toMs(value);
  if (time === null) return '';
  const date = new Date(time);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const formatDateShort = (value) => {
  const time = toMs(value);
  return time === null
    ? '-'
    : new Date(time).toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
      });
};

const formatTime12 = (value) => {
  const time = toMs(value);
  return time === null
    ? '-'
    : new Date(time).toLocaleTimeString('en-IN', {
        hour: '2-digit', minute: '2-digit', hour12: true,
      });
};

const formatDateTime12 = (value) =>
  toMs(value) === null ? '-' : `${formatDateShort(value)}, ${formatTime12(value)}`;

const isSameDay = (first, second) =>
  new Date(first).toDateString() === new Date(second).toDateString();

const formatRange = (start, end) => {
  const startMs = toMs(start);
  const endMs = toMs(end);
  if (startMs === null || endMs === null) return '-';
  return isSameDay(startMs, endMs)
    ? `${formatDateShort(startMs)}, ${formatTime12(startMs)} - ${formatTime12(endMs)}`
    : `${formatDateTime12(startMs)} - ${formatDateTime12(endMs)}`;
};

const formatDayHeading = (time) =>
  new Date(time).toLocaleDateString('en-IN', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
  });

const unwrapList = (data, key) => {
  if (Array.isArray(data)) return data;
  if (key && Array.isArray(data?.[key])) return data[key];
  return [];
};

export default function EventSessions() {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [sessions, setSessions] = useState([]);
  const [availableSpeakers, setAvailableSpeakers] = useState([]);
  const [sessionSpeakers, setSessionSpeakers] = useState([]);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [editingSessionId, setEditingSessionId] = useState(null);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [loadingSpeakers, setLoadingSpeakers] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const selectedEvent = events.find(
    (event) => String(event.event_id) === String(selectedEventId),
  );

  const sortedSessions = useMemo(() => [...sessions].sort((a, b) => {
    const timeDifference = (toMs(a.start_datetime) ?? 0) - (toMs(b.start_datetime) ?? 0);
    return timeDifference || Number(a.display_order) - Number(b.display_order);
  }), [sessions]);

  const dayGroups = useMemo(() => {
    const groups = [];
    sortedSessions.forEach((session) => {
      const start = toMs(session.start_datetime);
      const key = start === null ? 'unknown' : new Date(start).toDateString();
      let group = groups.find((item) => item.key === key);
      if (!group) {
        group = { key, ms: start, items: [] };
        groups.push(group);
      }
      group.items.push(session);
    });
    return groups;
  }, [sortedSessions]);

  const buildSuggestion = (event, list) => {
    const nextOrder = list.reduce(
      (max, item) => Math.max(max, Number(item.display_order) || 0), 0,
    ) + 1;
    const eventStart = toMs(event?.start_datetime);
    const eventEnd = toMs(event?.end_datetime);
    if (eventStart === null) return { ...EMPTY_FORM, display_order: nextOrder };

    const lastEnd = list.reduce(
      (max, item) => Math.max(max, toMs(item.end_datetime) ?? 0), 0,
    );
    let start = lastEnd > eventStart ? lastEnd : eventStart;
    if (eventEnd !== null && start >= eventEnd) start = eventStart;
    let end = start + 60 * 60 * 1000;
    if (eventEnd !== null && end > eventEnd) end = eventEnd;

    return {
      ...EMPTY_FORM,
      start_datetime: toInputValue(start),
      end_datetime: toInputValue(end),
      display_order: nextOrder,
    };
  };

  const loadEvents = async () => {
    try {
      setLoadingEvents(true);
      setError('');
      const data = await getAdminEvents();
      setEvents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to load events.');
    } finally {
      setLoadingEvents(false);
    }
  };

  const loadAvailableSpeakers = async () => {
    try {
      setLoadingSpeakers(true);
      const data = await getSpeakers();
      setAvailableSpeakers(unwrapList(data, 'speakers'));
    } catch (err) {
      setError(err.message || 'Failed to load speakers.');
    } finally {
      setLoadingSpeakers(false);
    }
  };

  const loadSessions = async (eventId, keepMessages = false) => {
    if (!eventId) {
      setSessions([]);
      setFormData(EMPTY_FORM);
      return;
    }
    try {
      setLoadingSessions(true);
      if (!keepMessages) {
        setError('');
        setMessage('');
      }
      const data = await getEventSessions(eventId);
      const list = Array.isArray(data) ? data : [];
      setSessions(list);
      const event = events.find((item) => String(item.event_id) === String(eventId));
      setFormData(buildSuggestion(event, list));
    } catch (err) {
      setError(err.message || 'Failed to load event sessions.');
      setSessions([]);
    } finally {
      setLoadingSessions(false);
    }
  };

  useEffect(() => {
    loadEvents();
    loadAvailableSpeakers();
  }, []);

  useEffect(() => {
    if (!selectedEventId) {
      setSessions([]);
      setFormData(EMPTY_FORM);
      setEditingSessionId(null);
      setSessionSpeakers([]);
      return;
    }
    loadSessions(selectedEventId);
    // loadSessions intentionally runs when the selected event changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedEventId, events]);

  const handleEventChange = (event) => {
    setSelectedEventId(event.target.value);
    setEditingSessionId(null);
    setSessionSpeakers([]);
    setMessage('');
    setError('');
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleSpeakerToggle = (speakerId, checked) => {
    const id = Number(speakerId);
    setSessionSpeakers((previous) => {
      if (checked) {
        if (previous.some((item) => Number(item.speaker_id) === id)) return previous;
        return [...previous, {
          speaker_id: id,
          speaker_role: 'SPEAKER',
          display_order: previous.length + 1,
        }];
      }
      return previous
        .filter((item) => Number(item.speaker_id) !== id)
        .map((item, index) => ({ ...item, display_order: index + 1 }));
    });
  };

  const handleSpeakerRoleChange = (speakerId, role) => {
    setSessionSpeakers((previous) => previous.map((item) => (
      Number(item.speaker_id) === Number(speakerId)
        ? { ...item, speaker_role: role }
        : item
    )));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');

    if (!selectedEventId || !selectedEvent) {
      setError('Please select an event first.');
      return;
    }
    if (!formData.session_name.trim()) {
      setError('Please enter a session name.');
      return;
    }
    if (!formData.start_datetime || !formData.end_datetime) {
      setError('Please select start and end date and time.');
      return;
    }

    const start = new Date(formData.start_datetime);
    const end = new Date(formData.end_datetime);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      setError('Please enter valid start and end date and time.');
      return;
    }
    if (end <= start) {
      setError('End time must be after the start time.');
      return;
    }

    const eventStart = toMs(selectedEvent.start_datetime);
    const eventEnd = toMs(selectedEvent.end_datetime);
    if (eventStart === null || eventEnd === null) {
      setError('The selected event has an invalid start or end date and time.');
      return;
    }
    if (start.getTime() < eventStart || end.getTime() > eventEnd) {
      setError(`A session must stay within the event time: ${formatRange(
        selectedEvent.start_datetime, selectedEvent.end_datetime,
      )}.`);
      return;
    }

    const displayOrder = Number(formData.display_order);
    if (!Number.isInteger(displayOrder) || displayOrder < 1) {
      setError('Display order must be a positive whole number.');
      return;
    }

    const others = sessions.filter(
      (item) => Number(item.session_id) !== Number(editingSessionId),
    );
    const orderClash = others.find(
      (item) => Number(item.display_order) === displayOrder,
    );
    if (orderClash) {
      const nextOrder = others.reduce(
        (max, item) => Math.max(max, Number(item.display_order) || 0), 0,
      ) + 1;
      setError(`Display order ${displayOrder} is already used by "${orderClash.session_name}". Try ${nextOrder}.`);
      return;
    }

    const overlap = others.find((item) =>
      (toMs(item.start_datetime) ?? 0) < end.getTime()
      && (toMs(item.end_datetime) ?? 0) > start.getTime());
    if (overlap) {
      const confirmed = await showConfirmDialog({
        title: 'Session overlap',
        text: `This session overlaps with "${overlap.session_name}" (${formatRange(
          overlap.start_datetime,
          overlap.end_datetime,
        )}). Save it anyway?`,
        confirmButtonText: 'Save anyway',
      });
      if (!confirmed) return;
    }

    try {
      setSaving(true);
      const sessionData = {
        session_name: formData.session_name.trim(),
        description: formData.description.trim(),
        start_datetime: start.toISOString(),
        end_datetime: end.toISOString(),
        venue_name: formData.venue_name.trim(),
        price: formData.price || '0.00',
        is_optional: Boolean(formData.is_optional),
        capacity: formData.capacity ? Number(formData.capacity) : null,
        registration_open: Boolean(formData.registration_open),
        display_order: displayOrder,
      };

      let savedSessionId;
      if (editingSessionId) {
        const result = await updateEventSession(editingSessionId, sessionData);
        savedSessionId = result?.session?.session_id ?? result?.session_id ?? editingSessionId;
      } else {
        const result = await createEventSession({
          event_id: Number(selectedEventId),
          ...sessionData,
        });
        savedSessionId = result?.session?.session_id ?? result?.session_id;
      }
      if (!savedSessionId) {
        throw new Error('Session was saved but its ID was not returned. Reload and assign speakers again.');
      }

      const assignments = sessionSpeakers.map((item, index) => ({
        speaker_id: Number(item.speaker_id),
        speaker_role: item.speaker_role,
        display_order: index + 1,
      }));
      await saveSessionSpeakers(savedSessionId, assignments);

      setMessage(editingSessionId
        ? 'Session and speaker assignments updated successfully.'
        : 'Session and speaker assignments created successfully.');
      await showSuccessToast(editingSessionId
        ? 'Session updated successfully!'
        : 'Session created successfully!');
      setEditingSessionId(null);
      setSessionSpeakers([]);
      await loadSessions(selectedEventId, true);
    } catch (err) {
      setError(err.message || 'Failed to save session and speaker assignments.');
      await showErrorAlert('Session save failed', err.message || 'Failed to save session and speaker assignments.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (session) => {
    setEditingSessionId(session.session_id);
    setFormData({
      session_name: session.session_name || '',
      description: session.description || '',
      start_datetime: toInputValue(session.start_datetime),
      end_datetime: toInputValue(session.end_datetime),
      venue_name: session.venue_name || '',
      price: session.price || '0.00',
      is_optional: Boolean(session.is_optional),
      capacity: session.capacity ?? '',
      registration_open: session.registration_open !== false,
      display_order: session.display_order || 1,
    });
    setSessionSpeakers([]);
    setMessage('');
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const data = await getSessionSpeakers(session.session_id);
      const assignments = unwrapList(data, 'speakers');
      setSessionSpeakers(assignments.map((speaker, index) => ({
        speaker_id: Number(speaker.speaker_id),
        speaker_role: speaker.speaker_role || 'SPEAKER',
        display_order: speaker.display_order || index + 1,
      })));
    } catch (err) {
      setError(err.message || 'Failed to load speakers assigned to this session.');
    }
  };

  const handleCancelEdit = () => {
    setEditingSessionId(null);
    setSessionSpeakers([]);
    setFormData(buildSuggestion(selectedEvent, sessions));
    setMessage('');
    setError('');
  };

  const handleDelete = async (sessionId) => {
    const confirmed = await showConfirmDialog({
      title: 'Delete session?',
      text: 'This event session will be permanently deleted.',
      confirmButtonText: 'Delete',
    });
    if (!confirmed) return;
    try {
      setError('');
      setMessage('');
      await deleteEventSession(sessionId);
      setMessage('Event session deleted successfully.');
      await showSuccessToast('Event session deleted successfully!');
      if (Number(editingSessionId) === Number(sessionId)) {
        setEditingSessionId(null);
        setSessionSpeakers([]);
      }
      await loadSessions(selectedEventId, true);
    } catch (err) {
      setError(err.message || 'Failed to delete event session.');
      await showErrorAlert('Delete failed', err.message || 'Failed to delete event session.');
    }
  };

  return (
    <div className="event-sessions-page">
      <div className="event-sessions-header">
        <div className="event-sessions-heading-icon"><ListOrdered size={22} /></div>
        <div>
          <span className="event-sessions-eyebrow">EVENT PLANNING</span>
          <h1>Event Sessions</h1>
          <p>Build your event timeline, set attendee access and pricing, and assign speakers.</p>
        </div>
      </div>

      <div className="event-session-selector-card">
        <div className="selector-icon"><Calendar size={20} /></div>
        <div className="selector-content">
          <label htmlFor="event-select">Select Event</label>
          <select id="event-select" value={selectedEventId} onChange={handleEventChange} disabled={loadingEvents}>
            <option value="">{loadingEvents ? 'Loading events...' : 'Select an event'}</option>
            {events.map((eventItem) => (
              <option key={eventItem.event_id} value={eventItem.event_id}>{eventItem.title}</option>
            ))}
          </select>
        </div>
      </div>

      {message && <div className="event-session-message success">{message}</div>}
      {error && <div className="event-session-message error">{error}</div>}

      {!selectedEventId && !loadingEvents && (
        <div className="event-session-empty">
          <Calendar size={40} />
          <h2>Select an event</h2>
          <p>Choose an event above to manage its sessions.</p>
        </div>
      )}

      {selectedEventId && selectedEvent && (
        <>
          <div className="selected-event-card">
            <div className="selected-event-title">
              <span>Selected Event</span>
              <h2>{selectedEvent.title}</h2>
            </div>
            <div className="event-time-strip">
              <Clock size={17} />
              <div><span>Event timing</span><strong>{formatRange(selectedEvent.start_datetime, selectedEvent.end_datetime)}</strong></div>
            </div>
            <div className="selected-event-details">
              <div className="event-detail"><Tag size={17} /><div><span>Category</span><strong>{selectedEvent.category_name || selectedEvent.category?.name || 'Not specified'}</strong></div></div>
              <div className="event-detail"><Calendar size={17} /><div><span>Type</span><strong>{selectedEvent.event_type || 'Not specified'}</strong></div></div>
              <div className="event-detail"><MapPin size={17} /><div><span>Venue</span><strong>{selectedEvent.venue_name || 'Not specified'}</strong></div></div>
              <div className="event-detail"><MapPin size={17} /><div><span>Address</span><strong>{selectedEvent.venue_address || selectedEvent.address || 'Not specified'}</strong></div></div>
            </div>
          </div>

          <div className="session-policy-note">
            <Info size={18} />
            <p><strong>How attendee choices work</strong> Required sessions are added automatically. Mark a session optional when attendees can add or skip it; use this for sessions they can choose instead of a required activity. You can close registration or set a capacity at any time.</p>
          </div>

          <div className="event-session-form-card">
            <div className="form-card-header">
              <div>
                <h2>{editingSessionId ? 'Edit Session' : 'Add Session'}</h2>
                <p>Set the schedule, attendee access and session-specific details.</p>
              </div>
              {editingSessionId && <button type="button" className="cancel-edit-btn" onClick={handleCancelEdit}><X size={15} />Cancel Edit</button>}
            </div>

            <form onSubmit={handleSubmit} className="event-session-form">
              <div className="form-group session-name-field">
                <label>Session Name<span>*</span></label>
                <input type="text" name="session_name" value={formData.session_name} onChange={handleChange} placeholder="e.g. Haldi Ceremony" maxLength={150} required />
              </div>
              <div className="form-group">
                <label>Display Order<span>*</span></label>
                <input type="number" name="display_order" value={formData.display_order} onChange={handleChange} min="1" step="1" required />
                <small className="field-hint">Suggested automatically using the next available number.</small>
              </div>
              <div className="form-group">
                <label>Start Date &amp; Time<span>*</span></label>
                <input type="datetime-local" name="start_datetime" value={formData.start_datetime} onChange={handleChange} required />
                {formData.start_datetime && <small className="field-hint">{formatDateTime12(formData.start_datetime)}</small>}
              </div>
              <div className="form-group">
                <label>End Date &amp; Time<span>*</span></label>
                <input type="datetime-local" name="end_datetime" value={formData.end_datetime} onChange={handleChange} required />
                {formData.end_datetime && <small className="field-hint">{formatDateTime12(formData.end_datetime)}</small>}
              </div>
              <div className="form-group">
                <label>Venue</label>
                <input type="text" name="venue_name" value={formData.venue_name} onChange={handleChange} placeholder="Session venue" maxLength={150} />
              </div>
              <div className="form-group">
                <label>Session Price</label>
                <input type="number" name="price" value={formData.price} onChange={handleChange} min="0" max="99999999.99" step="0.01" required />
                <small className="field-hint">Set 0.00 for free or included.</small>
              </div>
              <div className="form-group">
                <label>Session Capacity</label>
                <input type="number" name="capacity" value={formData.capacity} onChange={handleChange} min="1" step="1" placeholder="Use event capacity" />
              </div>
              <div className="form-group session-access-options">
                <span className="session-access-heading">Attendee access</span>
                <label>
                  <input type="checkbox" name="is_optional" checked={formData.is_optional} onChange={(event) => setFormData((previous) => ({ ...previous, is_optional: event.target.checked }))} />
                  Optional — attendee chooses whether to attend
                </label>
                <label>
                  <input type="checkbox" name="registration_open" checked={formData.registration_open} onChange={(event) => setFormData((previous) => ({ ...previous, registration_open: event.target.checked }))} />
                  Registration is open for this session
                </label>
              </div>
              <div className="form-group description-field">
                <label>Description</label>
                <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Enter session description" rows="3" />
              </div>
              {formData.start_datetime && formData.end_datetime && (
                <div className="session-duration-summary">
                  Duration: {Math.max(0, Math.round((new Date(formData.end_datetime) - new Date(formData.start_datetime)) / 60000))} minutes
                </div>
              )}

              <div className="form-group description-field session-speakers-field">
                <label className="field-title"><Users size={16} /> Assign Speakers / Mentors / Judges</label>
                <p className="speaker-help-text">Choose existing speaker profiles and set their roles for this session.</p>
                {loadingSpeakers ? <p className="loading-text">Loading speakers...</p> : availableSpeakers.length === 0 ? (
                  <p className="empty-text">No speaker profiles found. Create profiles in Speaker Management first.</p>
                ) : (
                  <div className="session-speakers-container">
                    <div className="speaker-select-wrapper">
                      <select className="master-speaker-select" value="" onChange={(event) => {
                        const speakerId = Number(event.target.value);
                        if (speakerId) handleSpeakerToggle(speakerId, true);
                      }}>
                        <option value="">+ Add a speaker, mentor, or judge...</option>
                        {availableSpeakers.map((speaker) => {
                          const speakerId = Number(speaker.speaker_id);
                          const selected = sessionSpeakers.some((item) => Number(item.speaker_id) === speakerId);
                          return <option key={speakerId} value={speakerId} disabled={selected}>{speaker.full_name}{selected ? ' (Already added)' : ''}</option>;
                        })}
                      </select>
                    </div>
                    <div className="assigned-speakers-list">
                      {sessionSpeakers.length === 0 ? <div className="no-speakers-assigned">No speakers assigned to this session yet.</div> : sessionSpeakers.map((assignment) => {
                        const speaker = availableSpeakers.find((item) => Number(item.speaker_id) === Number(assignment.speaker_id));
                        if (!speaker) return null;
                        return (
                          <div key={assignment.speaker_id} className="assigned-speaker-card">
                            <div className="speaker-info">
                              <span className="speaker-name-text">{speaker.full_name}</span>
                              {speaker.company_name && <small>{speaker.job_title ? `${speaker.job_title} · ` : ''}{speaker.company_name}</small>}
                            </div>
                            <div className="speaker-action-group">
                              <select className="role-dropdown" value={assignment.speaker_role} onChange={(event) => handleSpeakerRoleChange(assignment.speaker_id, event.target.value)} aria-label={`Role for ${speaker.full_name}`}>
                                {SPEAKER_ROLES.map((role) => <option key={role} value={role}>{role.charAt(0) + role.slice(1).toLowerCase()}</option>)}
                              </select>
                              <button type="button" className="remove-speaker-btn" onClick={() => handleSpeakerToggle(assignment.speaker_id, false)} title="Remove speaker" aria-label={`Remove ${speaker.full_name}`}><X size={16} /></button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                <p className="selected-count">Total assigned: <strong>{sessionSpeakers.length}</strong></p>
              </div>

              <div className="form-actions">
                {editingSessionId && <button type="button" className="secondary-btn" onClick={handleCancelEdit}><X size={16} />Cancel</button>}
                <button type="submit" className="primary-btn" disabled={saving || loadingSessions}>
                  {editingSessionId ? <><Edit size={16} />{saving ? 'Updating...' : 'Update Session'}</> : <><Plus size={16} />{saving ? 'Adding...' : 'Add Session'}</>}
                </button>
              </div>
            </form>
          </div>

          <div className="event-session-list-card">
            <div className="list-card-header">
              <div><h2>Sessions</h2><p>{selectedEvent.title}</p></div>
              <div className="session-count">{sessions.length}</div>
            </div>
            {loadingSessions ? <div className="session-loading">Loading sessions...</div> : sessions.length === 0 ? (
              <div className="no-sessions"><ListOrdered size={36} /><h3>No sessions added</h3><p>Add a session using the form above.</p></div>
            ) : (
              <div className="sessions-table-wrapper">
                <table className="sessions-table">
                  <thead><tr><th>#</th><th>Session</th><th>Time &amp; venue</th><th>Attendee access</th><th>Actions</th></tr></thead>
                  <tbody>
                    {dayGroups.map((group) => (
                      <Fragment key={group.key}>
                        <tr className="day-row"><td colSpan={5}><strong>{group.ms === null ? 'Date not set' : formatDayHeading(group.ms)}</strong><em>{group.items.length} {group.items.length === 1 ? 'session' : 'sessions'}</em></td></tr>
                        {group.items.map((session) => {
                          const start = toMs(session.start_datetime);
                          const end = toMs(session.end_datetime);
                          const sameDay = start !== null && end !== null && isSameDay(start, end);
                          return (
                            <tr key={session.session_id}>
                              <td><span className="order-number">{session.display_order}</span></td>
                              <td><div className="session-name">{session.session_name}</div>{session.description && <div className="session-description">{session.description}</div>}</td>
                              <td><div className="schedule-item"><Clock size={15} /><div>{formatTime12(session.start_datetime)} - {sameDay ? formatTime12(session.end_datetime) : formatDateTime12(session.end_datetime)}{session.venue_name && <small>{session.venue_name}</small>}</div></div></td>
                              <td>
                                <span className="session-price-label">{Number(session.price || 0) > 0 ? `${selectedEvent.currency || 'INR'} ${Number(session.price).toFixed(2)}` : 'Free / included'}</span>
                                <span className={`session-access-badge ${session.is_optional ? 'is-optional' : 'is-required'}`}>{session.is_optional ? 'Attendee choice' : 'Required'}</span>
                                <small className="session-access-label">{session.registration_open === false ? 'Registration closed' : 'Registration open'}{session.capacity ? ` · Capacity ${session.capacity}` : ''}</small>
                              </td>
                              <td><div className="table-actions">
                                <button type="button" className="edit-btn" onClick={() => handleEdit(session)} title="Edit session" aria-label="Edit session"><Edit size={15} /></button>
                                <button type="button" className="delete-btn" onClick={() => handleDelete(session.session_id)} title="Delete session" aria-label="Delete session"><Trash2 size={15} /></button>
                              </div></td>
                            </tr>
                          );
                        })}
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
