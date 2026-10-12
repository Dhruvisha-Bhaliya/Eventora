import React, { useEffect, useState } from 'react';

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
} from '../../../services/api';

import '../../../styles/admin/EventSessions.css';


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


    // ============================================================
    // LOAD SESSIONS
    // ============================================================

    useEffect(() => {

        if (!selectedEventId) {

            setSessions([]);
            setFormData(emptyForm);
            setEditingSessionId(null);

            return;
        }

        loadSessions(selectedEventId);

    }, [selectedEventId]);


    const loadSessions = async (eventId) => {

        try {

            setLoadingSessions(true);
            setError('');
            setMessage('');

            const data = await getEventSessions(eventId);

            setSessions(
                Array.isArray(data)
                    ? data
                    : []
            );

        } catch (err) {

            setError(
                err.message ||
                'Failed to load event sessions.'
            );

            setSessions([]);

        } finally {

            setLoadingSessions(false);

        }
    };


    // ============================================================
    // EVENT CHANGE
    // ============================================================

    const handleEventChange = (e) => {

        setSelectedEventId(e.target.value);

        setFormData(emptyForm);
        setEditingSessionId(null);
        setSessionSpeakers([]);

        setMessage('');
        setError('');
    };


    // ============================================================
    // FORM CHANGE
    // ============================================================

    const handleChange = (e) => {

        const {
            name,
            value,
        } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };


    // ============================================================
    // DATE FORMAT FOR INPUT
    // ============================================================

    const formatDateTimeForInput = (value) => {

        if (!value) {
            return '';
        }

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return '';
        }

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, '0');

        const day = String(
            date.getDate()
        ).padStart(2, '0');

        const hours = String(
            date.getHours()
        ).padStart(2, '0');

        const minutes = String(
            date.getMinutes()
        ).padStart(2, '0');

        return `${year}-${month}-${day}T${hours}:${minutes}`;
    };


    // ============================================================
    // DISPLAY DATE
    // ============================================================

    const formatDateTime = (value) => {

        if (!value) {
            return '-';
        }

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return '-';
        }

        return date.toLocaleString(
            'en-IN',
            {
                dateStyle: 'medium',
                timeStyle: 'short',
            }
        );
    };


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

        setError('');
        setMessage('');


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

            <div className="event-sessions-header">

                <div>

                    <h1>
                        Event Sessions
                    </h1>

                    <p>
                        Manage functions, sessions and schedules
                        for your events.
                    </p>

                </div>

            </div>


            {/* ====================================================
                EVENT SELECTOR
            ===================================================== */}

            <div className="event-session-selector-card">

                <div className="selector-icon">
                    <Calendar size={20} />
                </div>

                <div className="selector-content">

                    <label htmlFor="event-select">
                        Select Event
                    </label>

                    <select
                        id="event-select"
                        value={selectedEventId}
                        onChange={handleEventChange}
                        disabled={loadingEvents}
                    >

                        <option value="">
                            {loadingEvents
                                ? 'Loading events...'
                                : 'Select an event'}
                        </option>

                        {events.map((event) => (

                            <option
                                key={event.event_id}
                                value={event.event_id}
                            >
                                {event.title}
                            </option>

                        ))}

                    </select>

                </div>

            </div>


            {/* ====================================================
                MESSAGES
            ===================================================== */}

            {message && (

                <div className="event-session-message success">
                    {message}
                </div>

            )}

            {error && (

                <div className="event-session-message error">
                    {error}
                </div>

            )}


            {/* ====================================================
                NO EVENT
            ===================================================== */}

            {!selectedEventId && !loadingEvents && (

                <div className="event-session-empty">

                    <Calendar size={40} />

                    <h2>
                        Select an event
                    </h2>

                    <p>
                        Choose an event above to manage
                        its sessions.
                    </p>

                </div>

            )}


            {/* ====================================================
                SELECTED EVENT
            ===================================================== */}

            {selectedEventId && selectedEvent && (

                <>

                    <div className="selected-event-card">

                        <div className="selected-event-title">

                            <span>
                                Selected Event
                            </span>

                            <h2>
                                {selectedEvent.title}
                            </h2>

                        </div>


                        <div className="selected-event-details">


                            <div className="event-detail">

                                <Tag size={17} />

                                <div>

                                    <span>
                                        Category
                                    </span>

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

                                    <span>
                                        Type
                                    </span>

                                    <strong>
                                        {selectedEvent.event_type ||
                                            'Not specified'}
                                    </strong>

                                </div>

                            </div>


                            <div className="event-detail">

                                <MapPin size={17} />

                                <div>

                                    <span>
                                        Venue
                                    </span>

                                    <strong>
                                        {selectedEvent.venue_name ||
                                            'Not specified'}
                                    </strong>

                                </div>

                            </div>


                            <div className="event-detail">

                                <MapPin size={17} />

                                <div>

                                    <span>
                                        Address
                                    </span>

                                    <strong>
                                        {selectedEvent.address ||
                                            'Not specified'}
                                    </strong>

                                </div>

                            </div>

                        </div>

                    </div>


                    {/* ==================================================
                        FORM
                    =================================================== */}

                    <div className="event-session-form-card">

                        <div className="form-card-header">

                            <div>

                                <h2>
                                    {editingSessionId
                                        ? 'Edit Session'
                                        : 'Add Session'}
                                </h2>

                                <p>
                                    Create a function or schedule
                                    for this event.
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

            )}

        </div>
    );
};


export default EventSessions;