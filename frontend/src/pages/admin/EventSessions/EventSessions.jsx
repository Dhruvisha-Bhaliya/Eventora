import React, { useEffect, useMemo, useState } from 'react';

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
    deleteSessionSpeaker,
  getAdminEvents,
  getEventSessions,
  createEventSession,
  updateEventSession,
  deleteEventSession,
} from '../../../services/api';

import '../../../styles/admin/EventSessions.css';

/* ============================================================
   DATE / TIME HELPERS (all display times are 12-hour)
============================================================ */

const EventSessions = () => {

    // ============================================================
    // STATE
    // ============================================================

    const [events, setEvents] = useState([]);
    const [selectedEventId, setSelectedEventId] = useState('');
    const [sessions, setSessions] = useState([]);

    const emptyForm = {
        session_name: '',
        description: '',
        start_datetime: '',
        end_datetime: '',
        display_order: 1,
    };

    const [formData, setFormData] = useState(emptyForm);
    const [editingSessionId, setEditingSessionId] = useState(null);

    const [loadingEvents, setLoadingEvents] = useState(true);
    const [loadingSessions, setLoadingSessions] = useState(false);
    const [saving, setSaving] = useState(false);

    const [message, setMessage] = useState('');
    const [error, setError] = useState('');


    const [availableSpeakers, setAvailableSpeakers] = useState([]);
    const [sessionSpeakers, setSessionSpeakers] = useState([]);
    const [loadingSpeakers, setLoadingSpeakers] = useState(false);


    // ============================================================
    // LOAD EVENTS
    // ============================================================

    
    useEffect(() => {
        loadEvents();
        loadAvailableSpeakers();
    }, []);

    const loadAvailableSpeakers = async () => {
        try {
            setLoadingSpeakers(true);

            const data = await getSpeakers();

            // Supports either an array or { speakers: [...] }
            const speakerList = Array.isArray(data)
                ? data
                : Array.isArray(data?.speakers)
                    ? data.speakers
                    : [];

            setAvailableSpeakers(speakerList);
        } catch (err) {
            setError(
                err.message || 'Failed to load speakers.'
            );
        } finally {
            setLoadingSpeakers(false);
        }
    };


    const loadEvents = async () => {

        try {

            setLoadingEvents(true);
            setError('');

            const data = await getAdminEvents();

            setEvents(
                Array.isArray(data)
                    ? data
                    : []
            );

        } catch (err) {

            setError(
                err.message || 'Failed to load events.'
            );

        } finally {

            setLoadingEvents(false);

        }
    };


    // ============================================================
    // SELECTED EVENT
    // ============================================================

    const selectedEvent = events.find(
        (event) =>
            String(event.event_id) ===
            String(selectedEventId)
    );

const pad = (n) => String(n).padStart(2, '0');

const toMs = (value) => {
  if (!value) return null;
  const t = new Date(value).getTime();
  return Number.isNaN(t) ? null : t;
};

// Value for <input type="datetime-local">
const toInputValue = (ms) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const formatTime12 = (value) => {
  const t = toMs(value);
  if (t === null) return '-';
  return new Date(t).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

const formatDateShort = (value) => {
  const t = toMs(value);
  if (t === null) return '-';
  return new Date(t).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const formatDateTime12 = (value) =>
  toMs(value) === null ? '-' : `${formatDateShort(value)}, ${formatTime12(value)}`;

const formatDayHeading = (ms) =>
  new Date(ms).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

const isSameDay = (a, b) =>
  new Date(a).toDateString() === new Date(b).toDateString();

// "15 Nov 2026, 09:00 am - 07:00 pm"  or  "15 Nov 2026, 09:00 am - 16 Nov 2026, 02:00 pm"
const formatRange = (start, end) => {
  const s = toMs(start);
  const e = toMs(end);
  if (s === null || e === null) return '-';
  return isSameDay(s, e)
    ? `${formatDateShort(s)}, ${formatTime12(s)} - ${formatTime12(e)}`
    : `${formatDateTime12(s)} - ${formatDateTime12(e)}`;
};

        setFormData(emptyForm);
        setEditingSessionId(null);
        setSessionSpeakers([]);
/* ============================================================
   PAGE

const EventSessions = () => {
  const emptyForm = {
    session_name: '',
    description: '',
    start_datetime: '',
    end_datetime: '',
    display_order: 1,
  };

  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [sessions, setSessions] = useState([]);

  const [formData, setFormData] = useState(emptyForm);
  const [editingSessionId, setEditingSessionId] = useState(null);

  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  /* ---------- Load events ---------- */

  useEffect(() => {
    (async () => {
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
    })();
  }, []);

  const selectedEvent = events.find(
    (event) => String(event.event_id) === String(selectedEventId)
  );

  /* ---------- Sorted sessions, grouped by day ---------- */

  const sortedSessions = useMemo(
    () =>
      [...sessions].sort(
        (a, b) =>
          (toMs(a.start_datetime) ?? 0) - (toMs(b.start_datetime) ?? 0) ||
          Number(a.display_order) - Number(b.display_order)
      ),
    [sessions]
  );

  const dayGroups = useMemo(() => {
    const groups = [];
    sortedSessions.forEach((session) => {
      const start = toMs(session.start_datetime);
      const key = start === null ? 'unknown' : new Date(start).toDateString();
      let group = groups.find((g) => g.key === key);
      if (!group) {
        group = { key, ms: start, items: [] };
        groups.push(group);
      }
      group.items.push(session);
    });
    return groups;
  }, [sortedSessions]);

  /* ---------- Smart defaults for a new session ----------
     - order = highest existing order + 1 (no more "order already used")
     - start = end of the last session (or the event start)
     - end   = start + 1 hour, never past the event end
  ------------------------------------------------------------ */

  const buildSuggestion = (event, list) => {
    const nextOrder =
      list.reduce((max, s) => Math.max(max, Number(s.display_order) || 0), 0) + 1;

    const eventStart = toMs(event?.start_datetime);
    const eventEnd = toMs(event?.end_datetime);

    if (eventStart === null) {
      return { ...emptyForm, display_order: nextOrder };
    }

    const lastEnd = list.reduce(
      (max, s) => Math.max(max, toMs(s.end_datetime) ?? 0),
      0
    );

    let start = lastEnd > eventStart ? lastEnd : eventStart;
    if (eventEnd !== null && start >= eventEnd) start = eventStart;

    let end = start + 60 * 60 * 1000;
    if (eventEnd !== null && end > eventEnd) end = eventEnd;

    return {
      ...emptyForm,
      start_datetime: toInputValue(start),
      end_datetime: toInputValue(end),
      display_order: nextOrder,
    };
  };

  /* ---------- Load sessions ---------- */

    const handleSpeakerToggle = (speakerId, checked) => {
        const id = Number(speakerId);

        setSessionSpeakers((previous) => {
            if (checked) {
                if (
                    previous.some(
                        (speaker) => speaker.speaker_id === id
                    )
                ) {
                    return previous;
                }

                return [
                    ...previous,
                    {
                        speaker_id: id,
                        speaker_role: 'SPEAKER',
                        display_order: previous.length + 1,
                    },
                ];
            }

            return previous
                .filter((speaker) => speaker.speaker_id !== id)
                .map((speaker, index) => ({
                    ...speaker,
                    display_order: index + 1,
                }));
        });
    };

    const handleSpeakerRoleChange = (speakerId, role) => {
        setSessionSpeakers((previous) =>
            previous.map((speaker) =>
                speaker.speaker_id === Number(speakerId)
                    ? { ...speaker, speaker_role: role }
                    : speaker
            )
        );
    };

    // ============================================================
    // SUBMIT
    // ============================================================

    const handleSubmit = async (e) => {

        e.preventDefault();

  const loadSessions = async (eventId, { keepMessages = false } = {}) => {
    try {
      setLoadingSessions(true);
      if (!keepMessages) {
        setError('');
        setMessage('');
      }

      const data = await getEventSessions(eventId);
      const list = Array.isArray(data) ? data : [];

      setSessions(list);

      const event = events.find((e) => String(e.event_id) === String(eventId));
      setFormData(buildSuggestion(event, list));
    } catch (err) {
      setError(err.message || 'Failed to load event sessions.');
      setSessions([]);
    } finally {
      setLoadingSessions(false);
    }
  };

  useEffect(() => {
    if (!selectedEventId) {
      setSessions([]);
      setFormData(emptyForm);
      setEditingSessionId(null);
      return;
    }
    loadSessions(selectedEventId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedEventId]);

  /* ---------- Handlers ---------- */

  const handleEventChange = (e) => {
    setSelectedEventId(e.target.value);
    setEditingSessionId(null);
    setMessage('');
    setError('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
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
      setError(
        `A session must stay within the event time: ${formatRange(
          selectedEvent.start_datetime,
          selectedEvent.end_datetime
        )}.`
      );
      return;
    }

    const displayOrder = Number(formData.display_order);

    if (!Number.isInteger(displayOrder) || displayOrder < 1) {
      setError('Display order must be a positive whole number.');
      return;
    }

    const others = sessions.filter((s) => s.session_id !== editingSessionId);

    const orderClash = others.find(
      (s) => Number(s.display_order) === displayOrder
    );

    if (orderClash) {
      const nextOrder =
        others.reduce((max, s) => Math.max(max, Number(s.display_order) || 0), 0) + 1;

      setError(
        `Display order ${displayOrder} is already used by "${orderClash.session_name}". Use ${nextOrder} (the next free number). Having several sessions on the same day is fine.`
      );
      return;
    }

    // Sessions may run in parallel, so an overlap only asks for confirmation.
    const overlap = others.find(
      (s) =>
        (toMs(s.start_datetime) ?? 0) < end.getTime() &&
        (toMs(s.end_datetime) ?? 0) > start.getTime()
    );

        // --------------------------------------------------------
        // EVENT
        // --------------------------------------------------------

        if (!selectedEventId) {

            setError('Please select an event first.');

            return;
        }


        // --------------------------------------------------------
        // SESSION NAME
        // --------------------------------------------------------

        if (!formData.session_name.trim()) {

            setError('Please enter a session name.');

            return;
        }


        // --------------------------------------------------------
        // START
        // --------------------------------------------------------

        if (!formData.start_datetime) {

            setError(
                'Please select start date and time.'
            );

            return;
        }


        // --------------------------------------------------------
        // END
        // --------------------------------------------------------

        if (!formData.end_datetime) {

            setError(
                'Please select end date and time.'
            );

            return;
        }


        const sessionStart = new Date(
            formData.start_datetime
        );

        const sessionEnd = new Date(
            formData.end_datetime
        );


        // --------------------------------------------------------
        // VALID DATE
        // --------------------------------------------------------

        if (
            Number.isNaN(sessionStart.getTime()) ||
            Number.isNaN(sessionEnd.getTime())
        ) {

            setError(
                'Please enter valid start and end date/time.'
            );

            return;
        }


        // --------------------------------------------------------
        // END > START
        // --------------------------------------------------------

        if (sessionEnd <= sessionStart) {

            setError(
                'End date and time must be after start date and time.'
            );

            return;
        }


        // --------------------------------------------------------
        // EVENT DATE VALIDATION
        // --------------------------------------------------------

        if (!selectedEvent) {

            setError(
                'Selected event could not be found.'
            );

            return;
        }


        const eventStart = new Date(
            selectedEvent.start_datetime
        );

        const eventEnd = new Date(
            selectedEvent.end_datetime
        );


        if (
            Number.isNaN(eventStart.getTime()) ||
            Number.isNaN(eventEnd.getTime())
        ) {

            setError(
                'Selected event has invalid start or end date/time.'
            );

            return;
        }


        // --------------------------------------------------------
        // SESSION WITHIN EVENT
        // --------------------------------------------------------

        if (sessionStart < eventStart) {

            setError(
                `Session cannot start before the event starts. Event starts on ${formatDateTime(
                    selectedEvent.start_datetime
                )}.`
            );

            return;
        }


        if (sessionEnd > eventEnd) {

            setError(
                `Session cannot end after the event ends. Event ends on ${formatDateTime(
                    selectedEvent.end_datetime
                )}.`
            );

            return;
        }


        // --------------------------------------------------------
        // DISPLAY ORDER
        // --------------------------------------------------------

        const displayOrder =
            Number(formData.display_order);

        if (
            !Number.isInteger(displayOrder) ||
            displayOrder < 1
        ) {

            setError(
                'Display order must be a positive number.'
            );

            return;
        }


        // ========================================================
        // SAVE
        // ========================================================

        try {
            setSaving(true);

            const sessionData = {
                session_name: formData.session_name.trim(),
                description: formData.description.trim(),
                start_datetime: sessionStart.toISOString(),
                end_datetime: sessionEnd.toISOString(),
                display_order: displayOrder,
            };

            let savedSessionId;

            if (editingSessionId) {
                const result = await updateEventSession(
                    editingSessionId,
                    sessionData
                );

                savedSessionId =
                    result?.session?.session_id ??
                    result?.session_id ??
                    editingSessionId;
            } else {
                const result = await createEventSession({
                    event_id: Number(selectedEventId),
                    ...sessionData,
                });

                savedSessionId =
                    result?.session?.session_id ??
                    result?.session_id;

                if (!savedSessionId) {
                    throw new Error(
                        'Session was created, but its ID was not returned. Please reload before assigning speakers.'
                    );
                }
            }

            // Save selected speakers for this session.
            // An empty array removes all current assignments.
            await saveSessionSpeakers(
                savedSessionId,
                sessionSpeakers.map((speaker, index) => ({
                    speaker_id: Number(speaker.speaker_id),
                    speaker_role: speaker.speaker_role,
                    display_order: index + 1,
                }))
            );

            setMessage(
                editingSessionId
                    ? 'Session and speakers updated successfully.'
                    : 'Session and speakers created successfully.'
            );

            setFormData(emptyForm);
            setSessionSpeakers([]);
            setEditingSessionId(null);

            await loadSessions(selectedEventId);
        } catch (err) {
            setError(
                err.message || 'Failed to save session and speakers.'
            );
        } finally {
            setSaving(false);
        }
    };


    // ============================================================
    // EDIT
    // ============================================================

    
    const handleEdit = async (session) => {
        setEditingSessionId(session.session_id);

        setFormData({
            session_name: session.session_name || '',
            description: session.description || '',
            start_datetime: formatDateTimeForInput(
                session.start_datetime
            ),
            end_datetime: formatDateTimeForInput(
                session.end_datetime
            ),
            display_order: session.display_order || 1,
        });

        setSessionSpeakers([]);
        setMessage('');
        setError('');

        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        });

        try {
            const data = await getSessionSpeakers(
                session.session_id
            );

            const assignedSpeakers = Array.isArray(data)
                ? data
                : Array.isArray(data?.speakers)
                    ? data.speakers
                    : [];

            setSessionSpeakers(
                assignedSpeakers.map((speaker, index) => ({
                    speaker_id: Number(speaker.speaker_id),
                    speaker_role:
                        speaker.speaker_role || 'SPEAKER',
                    display_order:
                        speaker.display_order || index + 1,
                }))
            );
        } catch (err) {
            setError(
                err.message ||
                'Failed to load speakers assigned to this session.'
            );
        }
    };


    // ============================================================
    // CANCEL EDIT
    // ============================================================

    const handleCancelEdit = () => {

        setEditingSessionId(null);

        setFormData(emptyForm);
        setSessionSpeakers([]);

        setMessage('');
        setError('');
    };


    // ============================================================
    // DELETE
    // ============================================================

    const handleDelete = async (sessionId) => {

        const confirmed = window.confirm(
            'Are you sure you want to delete this session?'
        );

        if (!confirmed) {
            return;
        }

        try {

            setError('');
            setMessage('');

            await deleteEventSession(sessionId);

            setMessage(
                'Event session deleted successfully.'
            );

            await loadSessions(selectedEventId);

        } catch (err) {

            setError(
                err.message ||
                'Failed to delete event session.'
            );
        }
    };


    // ============================================================
    // RENDER
    // ============================================================

    return (

        <div className="event-sessions-page">

            {/* ====================================================
                HEADER
            ===================================================== */}
    if (
      overlap &&
      !window.confirm(
        `This session overlaps with "${overlap.session_name}" (${formatRange(
          overlap.start_datetime,
          overlap.end_datetime
        )}). Save it anyway?`
      )
    ) {
      return;
    }

    try {
      setSaving(true);

      const sessionData = {
        session_name: formData.session_name.trim(),
        description: formData.description.trim(),
        start_datetime: start.toISOString(),
        end_datetime: end.toISOString(),
        display_order: displayOrder,
      };

      if (editingSessionId) {
        await updateEventSession(editingSessionId, sessionData);
      } else {
        await createEventSession({
          event_id: Number(selectedEventId),
          ...sessionData,
        });
      }

      setEditingSessionId(null);
      await loadSessions(selectedEventId, { keepMessages: true });

      setMessage(
        editingSessionId
          ? 'Event session updated successfully.'
          : 'Event session created successfully.'
      );
    } catch (err) {
      setError(err.message || 'Failed to save event session.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (session) => {
    setEditingSessionId(session.session_id);

    setFormData({
      session_name: session.session_name || '',
      description: session.description || '',
      start_datetime:
        toMs(session.start_datetime) === null ? '' : toInputValue(toMs(session.start_datetime)),
      end_datetime:
        toMs(session.end_datetime) === null ? '' : toInputValue(toMs(session.end_datetime)),
      display_order: session.display_order || 1,
    });

    setMessage('');
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingSessionId(null);
    setFormData(buildSuggestion(selectedEvent, sessions));
    setMessage('');
    setError('');
  };

  const handleDelete = async (sessionId) => {
    if (!window.confirm('Are you sure you want to delete this session?')) return;

    try {
      setError('');
      setMessage('');
      await deleteEventSession(sessionId);
      await loadSessions(selectedEventId, { keepMessages: true });
      setMessage('Event session deleted successfully.');
    } catch (err) {
      setError(err.message || 'Failed to delete event session.');
    }
  };

  /* ============================================================
     RENDER
  ============================================================ */

  return (
    <div className="event-sessions-page">
      <div className="event-sessions-header">
        <div>
          <h1>Event Sessions</h1>
          <p>Manage functions, sessions and schedules for your events.</p>
        </div>
      </div>

      <div className="event-session-selector-card">
        <div className="selector-icon">
          <Calendar size={20} />
        </div>

        <div className="selector-content">
          <label htmlFor="event-select">Select Event</label>

          <select
            id="event-select"
            value={selectedEventId}
            onChange={handleEventChange}
            disabled={loadingEvents}
          >
            <option value="">
              {loadingEvents ? 'Loading events...' : 'Select an event'}
            </option>

            {events.map((event) => (
              <option key={event.event_id} value={event.event_id}>
                {event.title}
              </option>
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
          {/* ---------- Selected event ---------- */}

          <div className="selected-event-card">
            <div className="selected-event-title">
              <span>Selected Event</span>
              <h2>{selectedEvent.title}</h2>
            </div>

            <div className="event-time-strip">
              <Clock size={17} />
              <div>
                <span>Event timing</span>
                <strong>
                  {formatRange(selectedEvent.start_datetime, selectedEvent.end_datetime)}
                </strong>
              </div>
            </div>

            <div className="selected-event-details">
              <div className="event-detail">
                <Tag size={17} />
                <div>
                  <span>Category</span>
                  <strong>
                    {selectedEvent.category_name ||
                      selectedEvent.category?.name ||
                      'Not specified'}
                  </strong>
                </div>
              </div>

              <div className="event-detail">
                <Calendar size={17} />
                <div>
                  <span>Type</span>
                  <strong>{selectedEvent.event_type || 'Not specified'}</strong>
                </div>
              </div>

              <div className="event-detail">
                <MapPin size={17} />
                <div>
                  <span>Venue</span>
                  <strong>{selectedEvent.venue_name || 'Not specified'}</strong>
                </div>
              </div>

              <div className="event-detail">
                <MapPin size={17} />
                <div>
                  <span>Address</span>
                  <strong>{selectedEvent.address || 'Not specified'}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* ---------- Form ---------- */}

          <div className="event-session-form-card">
            <div className="form-card-header">
              <div>
                <h2>{editingSessionId ? 'Edit Session' : 'Add Session'}</h2>
                <p>
                  You can add many sessions on the same day. Each one only needs
                  its own time slot.
                </p>
              </div>

              {editingSessionId && (
                <button
                  type="button"
                  className="cancel-edit-btn"
                  onClick={handleCancelEdit}
                >
                  <X size={15} />
                  Cancel Edit
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="event-session-form">
              <div className="form-group session-name-field">
                <label>
                  Session Name<span>*</span>
                </label>
                <input
                  type="text"
                  name="session_name"
                  value={formData.session_name}
                  onChange={handleChange}
                  placeholder="e.g. Haldi Ceremony"
                  maxLength={150}
                  required
                />
              </div>

              <div className="form-group">
                <label>
                  Display Order<span>*</span>
                </label>
                <input
                  type="number"
                  name="display_order"
                  value={formData.display_order}
                  onChange={handleChange}
                  min="1"
                  required
                />
                <small className="field-hint">
                  Filled automatically with the next free number.
                </small>
              </div>

              <div className="form-group">
                <label>
                  Start Date &amp; Time<span>*</span>
                </label>
                <input
                  type="datetime-local"
                  name="start_datetime"
                  value={formData.start_datetime}
                  onChange={handleChange}
                  required
                />
                {formData.start_datetime && (
                  <small className="field-hint">
                    {formatDateTime12(formData.start_datetime)}
                  </small>
                )}
              </div>

              <div className="form-group">
                <label>
                  End Date &amp; Time<span>*</span>
                </label>
                <input
                  type="datetime-local"
                  name="end_datetime"
                  value={formData.end_datetime}
                  onChange={handleChange}
                  required
                />
                {formData.end_datetime && (
                  <small className="field-hint">
                    {formatDateTime12(formData.end_datetime)}
                  </small>
                )}
              </div>

              <div className="form-group description-field">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter session description"
                  rows="3"
                />
              </div>

              <div className="form-actions">
                {editingSessionId && (
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={handleCancelEdit}
                  >
                    <X size={16} />
                    Cancel
                  </button>
                )}

                <button type="submit" className="primary-btn" disabled={saving}>
                  {editingSessionId ? (
                    <>
                      <Edit size={16} />
                      {saving ? 'Updating...' : 'Update Session'}
                    </>
                  ) : (
                    <>
                      <Plus size={16} />
                      {saving ? 'Adding...' : 'Add Session'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* ---------- Session list (grouped by day) ---------- */}

          <div className="event-session-list-card">
            <div className="list-card-header">
              <div>
                <h2>Sessions</h2>
                <p>{selectedEvent.title}</p>
              </div>
              <div className="session-count">{sessions.length}</div>
            </div>

            {loadingSessions ? (
              <div className="session-loading">Loading sessions...</div>
            ) : sessions.length === 0 ? (
              <div className="no-sessions">
                <ListOrdered size={36} />
                <h3>No sessions added</h3>
                <p>Add a session using the form above.</p>
              </div>
            ) : (
              <div className="sessions-table-wrapper">
                <table className="sessions-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Session</th>
                      <th>Time</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {dayGroups.map((group) => (
                      <React.Fragment key={group.key}>
                        <tr className="day-row">
                          <td colSpan={4}>
                            <strong>
                              {group.ms === null ? 'Date not set' : formatDayHeading(group.ms)}
                            </strong>
                            <em>
                              {group.items.length}{' '}
                              {group.items.length === 1 ? 'session' : 'sessions'}
                            </em>
                          </td>
                        </tr>

                        {group.items.map((session) => {
                          const s = toMs(session.start_datetime);
                          const e = toMs(session.end_datetime);
                          const sameDay = s !== null && e !== null && isSameDay(s, e);

                          return (
                            <tr key={session.session_id}>
                              <td>
                                <span className="order-number">
                                  {session.display_order}
                                </span>
                              </td>

                              <td>
                                <div className="session-name">{session.session_name}</div>
                                {session.description && (
                                  <div className="session-description">
                                    {session.description}
                                  </div>
                                )}
                              </td>

                              <td>
                                <div className="schedule-item">
                                  <Clock size={15} />
                                  <div>
                                    <div>
                                      {formatTime12(session.start_datetime)} -{' '}
                                      {sameDay
                                        ? formatTime12(session.end_datetime)
                                        : formatDateTime12(session.end_datetime)}
                                    </div>
                                  </div>
                                </div>
                              </td>

                              <td>
                                <div className="table-actions">
                                  <button
                                    type="button"
                                    className="cancel-edit-btn"
                                    onClick={handleCancelEdit}
                                >
                                    <X size={15} />
                                    Cancel Edit
                                </button>

                            )}

                        </div>


                        <form
                            onSubmit={handleSubmit}
                            className="event-session-form"
                        >

                            <div className="form-group session-name-field">

                                <label>
                                    Session Name
                                    <span>*</span>
                                </label>

                                <input
                                    type="text"
                                    name="session_name"
                                    value={
                                        formData.session_name
                                    }
                                    onChange={handleChange}
                                    placeholder="e.g. Haldi Ceremony"
                                    maxLength={150}
                                    required
                                />

                            </div>


                            <div className="form-group">

                                <label>
                                    Display Order
                                    <span>*</span>
                                </label>

                                <input
                                    type="number"
                                    name="display_order"
                                    value={
                                        formData.display_order
                                    }
                                    onChange={handleChange}
                                    min="1"
                                    required
                                />

                            </div>


                            <div className="form-group">

                                <label>
                                    Start Date & Time
                                    <span>*</span>
                                </label>

                                <input
                                    type="datetime-local"
                                    name="start_datetime"
                                    value={
                                        formData.start_datetime
                                    }
                                    onChange={handleChange}
                                    required
                                />

                            </div>


                            <div className="form-group">

                                <label>
                                    End Date & Time
                                    <span>*</span>
                                </label>

                                <input
                                    type="datetime-local"
                                    name="end_datetime"
                                    value={
                                        formData.end_datetime
                                    }
                                    onChange={handleChange}
                                    required
                                />

                            </div>


                            <div className="form-group description-field">

                                <label>
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    value={
                                        formData.description
                                    }
                                    onChange={handleChange}
                                    placeholder="Enter session description"
                                    rows="3"
                                />

                            </div>


                            {/* SPEAKERS / MENTORS / JUDGES */}
                            <div className="form-group description-field session-speakers-field">
                                <label className="field-title">
                                    Assign Speakers / Mentors / Judges
                                </label>
                                <p className="speaker-help-text">
                                    Select the people participating in this session and assign their specific roles.
                                </p>

                                {loadingSpeakers ? (
                                    <p className="loading-text">Loading speakers...</p>
                                ) : availableSpeakers.length === 0 ? (
                                    <p className="empty-text">
                                        No speaker profiles found. Create speaker profiles in Speaker Management first.
                                    </p>
                                ) : (
                                    <div className="session-speakers-container">
                                        {/* Speaker Selection Dropdown / Selector List */}
                                        <div className="speaker-select-wrapper">
                                            <select
                                                className="master-speaker-select"
                                                defaultValue=""
                                                onChange={(e) => {
                                                    const selectedId = Number(e.target.value);
                                                    if (!selectedId) return;
                                                    
                                                    // Check if already added
                                                    const exists = sessionSpeakers.some(item => item.speaker_id === selectedId);
                                                    if (!exists) {
                                                        handleSpeakerToggle(selectedId, true); // Adds speaker with default role
                                                    }
                                                    e.target.value = ""; // Reset dropdown
                                                }}
                                            >
                                                <option value="" disabled>
                                                    + Add a speaker, mentor, or judge...
                                                </option>
                                                {availableSpeakers.map((speaker) => {
                                                    const speakerId = Number(speaker.speaker_id);
                                                    const isAlreadySelected = sessionSpeakers.some(item => item.speaker_id === speakerId);
                                                    
                                                    return (
                                                        <option 
                                                            key={speakerId} 
                                                            value={speakerId}
                                                            disabled={isAlreadySelected}
                                                        >
                                                            {speaker.full_name} {isAlreadySelected ? "(Already Added)" : ""}
                                                        </option>
                                                    );
                                                })}
                                            </select>
                                        </div>

                                        {/* List of Assigned Speakers with their Role Dropdowns */}
                                        <div className="assigned-speakers-list">
                                            {sessionSpeakers.length === 0 ? (
                                                <div className="no-speakers-assigned">
                                                    No speakers assigned to this session yet. Choose one from the dropdown above.
                                                </div>
                                            ) : (
                                                sessionSpeakers.map((assignment) => {
                                                    const speakerData = availableSpeakers.find(
                                                        (s) => Number(s.speaker_id) === Number(assignment.speaker_id)
                                                    );
                                                    if (!speakerData) return null;

                                                    return (
                                                        <div key={assignment.speaker_id} className="assigned-speaker-card">
                                                            <div className="speaker-info">
                                                                <span className="speaker-name-text">
                                                                    {speakerData.full_name}
                                                                </span>
                                                            </div>

                                                            <div className="speaker-action-group">
                                                                <select
                                                                    className="role-dropdown"
                                                                    value={assignment.speaker_role}
                                                                    onChange={(e) =>
                                                                        handleSpeakerRoleChange(
                                                                            assignment.speaker_id,
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                >
                                                                    <option value="SPEAKER">Speaker</option>
                                                                    <option value="HOST">Host</option>
                                                                    <option value="MENTOR">Mentor</option>
                                                                    <option value="JUDGE">Judge</option>
                                                                    <option value="PANELIST">Panelist</option>
                                                                    <option value="GUEST">Guest</option>
                                                                </select>

                                                                <button
                                                                    type="button"
                                                                    className="remove-speaker-btn"
                                                                    onClick={() => handleSpeakerToggle(assignment.speaker_id, false)}
                                                                    title="Remove speaker"
                                                                >
                                                                    &times;
                                                                </button>
                                                            </div>
                                                        </div>
                                                    );
                                                })
                                            )}
                                        </div>
                                    </div>
                                )}

                                <p className="selected-count">
                                    Total assigned: <strong>{sessionSpeakers.length}</strong>
                                </p>
                            </div>


                            <div className="form-actions">

                                {editingSessionId && (

                                    <button
                                        type="button"
                                        className="secondary-btn"
                                        onClick={
                                            handleCancelEdit
                                        }
                                    >
                                        <X size={16} />
                                        Cancel
                                    </button>

                                )}


                                <button
                                    type="submit"
                                    className="primary-btn"
                                    disabled={saving}
                                >

                                    {editingSessionId ? (

                                        <>
                                            <Edit size={16} />

                                            {saving
                                                ? 'Updating...'
                                                : 'Update Session'}
                                        </>

                                    ) : (

                                        <>
                                            <Plus size={16} />

                                            {saving
                                                ? 'Adding...'
                                                : 'Add Session'}
                                        </>

                                    )}

                                </button>

                            </div>

                        </form>

                    </div>


                    {/* ==================================================
                        SESSION LIST
                    =================================================== */}

                    <div className="event-session-list-card">

                        <div className="list-card-header">

                            <div>

                                <h2>
                                    Sessions
                                </h2>

                                <p>
                                    {selectedEvent.title}
                                </p>

                            </div>

                            <div className="session-count">
                                {sessions.length}
                            </div>

                        </div>


                        {loadingSessions ? (

                            <div className="session-loading">
                                Loading sessions...
                            </div>

                        ) : sessions.length === 0 ? (

                            <div className="no-sessions">

                                <ListOrdered size={36} />

                                <h3>
                                    No sessions added
                                </h3>

                                <p>
                                    Add a session using
                                    the form above.
                                </p>

                            </div>

                        ) : (

                            <div className="sessions-table-wrapper">

                                <table className="sessions-table">

                                    <thead>

                                        <tr>

                                            <th>
                                                #
                                            </th>

                                            <th>
                                                Session
                                            </th>

                                            <th>
                                                Schedule
                                            </th>

                                            <th>
                                                Actions
                                            </th>

                                        </tr>

                                    </thead>


                                    <tbody>

                                        {sessions.map(
                                            (session) => (

                                                <tr
                                                    key={
                                                        session.session_id
                                                    }
                                                >

                                                    <td>

                                                        <span className="order-number">
                                                            {
                                                                session.display_order
                                                            }
                                                        </span>

                                                    </td>


                                                    <td>

                                                        <div className="session-name">
                                                            {
                                                                session.session_name
                                                            }
                                                        </div>

                                                        {session.description && (

                                                            <div className="session-description">
                                                                {
                                                                    session.description
                                                                }
                                                            </div>

                                                        )}

                                                    </td>


                                                    <td>

                                                        <div className="schedule-item">

                                                            <Clock size={15} />

                                                            <div>

                                                                <div>
                                                                    {formatDateTime(
                                                                        session.start_datetime
                                                                    )}
                                                                </div>

                                                                <div className="schedule-end">
                                                                    to{' '}
                                                                    {formatDateTime(
                                                                        session.end_datetime
                                                                    )}
                                                                </div>

                                                            </div>

                                                        </div>

                                                    </td>


                                                    <td>

                                                        <div className="table-actions">

                                                            <button
                                                                type="button"
                                                                className="edit-btn"
                                                                onClick={() =>
                                                                    handleEdit(
                                                                        session
                                                                    )
                                                                }
                                                                title="Edit session"
                                                            >
                                                                <Edit size={15} />
                                                            </button>


                                                            <button
                                                                type="button"
                                                                className="delete-btn"
                                                                onClick={() =>
                                                                    handleDelete(
                                                                        session.session_id
                                                                    )
                                                                }
                                                                title="Delete session"
                                                            >
                                                                <Trash2 size={15} />
                                                            </button>

                                                        </div>

                                                    </td>

                                                </tr>

                                            )
                                        )}

                                    </tbody>

                                </table>

                            </div>

                        )}

                    </div>

                </>

                                    className="edit-btn"
                                    onClick={() => handleEdit(session)}
                                    title="Edit session"
                                  >
                                    <Edit size={15} />
                                  </button>

                                  <button
                                    type="button"
                                    className="delete-btn"
                                    onClick={() => handleDelete(session.session_id)}
                                    title="Delete session"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </React.Fragment>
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
};

export default EventSessions;