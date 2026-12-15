import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    CalendarDays,
    ChevronDown,
    Clock3,
    FileQuestion,
    MapPin,
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    CheckCircle2,
    AlertCircle,
    ListChecks,
} from "lucide-react";

import {
    getOrganizerEvents,
    getEventCustomFields,
    createEventCustomField,
    updateEventCustomField,
    deleteEventCustomField,
} from "../../services/api";
import { showConfirmDialog, showErrorAlert, showSuccessToast } from "../../utils/alerts";

import "../../styles/admin/EventCustomFields.css";

const EventCustomFields = () => {
    // ============================================================
    // EVENTS
    // ============================================================

    const [events, setEvents] = useState([]);
    const [selectedEvent, setSelectedEvent] = useState(null);

    const [eventsLoading, setEventsLoading] = useState(true);
    const [eventsError, setEventsError] = useState("");

    const [eventDropdownOpen, setEventDropdownOpen] = useState(false);
    const [eventSearch, setEventSearch] = useState("");

    const dropdownRef = useRef(null);

    // ============================================================
    // CUSTOM FIELDS
    // ============================================================

    const [fields, setFields] = useState([]);
    const [fieldsLoading, setFieldsLoading] = useState(false);

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [editingId, setEditingId] = useState(null);

    // ============================================================
    // FORM
    // ============================================================

    const [formData, setFormData] = useState({
        field_name: "",
        field_type: "TEXT",
        is_required: false,
        display_order: 1,
        options: "",
    });

    // ============================================================
    // LOAD EVENTS
    // ============================================================

    const loadEvents = async () => {
        try {
            setEventsLoading(true);
            setEventsError("");

            const data = await getOrganizerEvents();

            const eventList = Array.isArray(data) ? data : [];

            setEvents(eventList);

            // If only one event exists, automatically select it.
            if (eventList.length === 1) {
                setSelectedEvent(eventList[0]);
            }
        } catch (err) {
            console.error("Failed to load events:", err);
            setEventsError(
                err.message || "Failed to load your events."
            );
        } finally {
            setEventsLoading(false);
        }
    };

    useEffect(() => {
        loadEvents();
    }, []);

    // ============================================================
    // LOAD CUSTOM FIELDS
    // ============================================================

    const loadFields = async (eventId) => {
        if (!eventId) {
            setFields([]);
            return;
        }

        try {
            setFieldsLoading(true);
            setError("");

            const data = await getEventCustomFields(eventId);

            setFields(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Failed to load custom fields:", err);

            setFields([]);
            setError(
                err.message ||
                "Failed to load custom registration fields."
            );
        } finally {
            setFieldsLoading(false);
        }
    };

    // Automatically load fields whenever event changes
    useEffect(() => {
        if (selectedEvent?.event_id) {
            loadFields(selectedEvent.event_id);
        } else {
            setFields([]);
        }

        resetForm();
    }, [selectedEvent]);

    // ============================================================
    // CLOSE DROPDOWN WHEN CLICKING OUTSIDE
    // ============================================================

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setEventDropdownOpen(false);
            }
        };

        document.addEventListener(
            "mousedown",
            handleOutsideClick
        );

        return () => {
            document.removeEventListener(
                "mousedown",
                handleOutsideClick
            );
        };
    }, []);

    // ============================================================
    // EVENT SEARCH
    // ============================================================

    const filteredEvents = useMemo(() => {
        const search = eventSearch.trim().toLowerCase();

        if (!search) {
            return events;
        }

        return events.filter((event) => {
            const title =
                event.title?.toLowerCase() || "";

            const category =
                event.category_name?.toLowerCase() || "";

            const venue =
                event.venue_name?.toLowerCase() || "";

            return (
                title.includes(search) ||
                category.includes(search) ||
                venue.includes(search)
            );
        });
    }, [events, eventSearch]);

    // ============================================================
    // SELECT EVENT
    // ============================================================

    const handleSelectEvent = (event) => {
        setSelectedEvent(event);
        setEventDropdownOpen(false);
        setEventSearch("");
        setError("");
        setSuccess("");
    };

    // ============================================================
    // FORM CHANGE
    // ============================================================

    const handleChange = (e) => {
        const {
            name,
            value,
            type,
            checked,
        } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]:
                type === "checkbox"
                    ? checked
                    : value,
        }));
    };

    // ============================================================
    // RESET FORM
    // ============================================================

    const resetForm = () => {
        setEditingId(null);

        setFormData({
            field_name: "",
            field_type: "TEXT",
            is_required: false,
            display_order: fields.length + 1,
            options: "",
        });
    };

    // ============================================================
    // SUBMIT
    // ============================================================

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!selectedEvent?.event_id) {
            setError("Please select an event first.");
            return;
        }

        if (!formData.field_name.trim()) {
            setError("Question name is required.");
            return;
        }

        if (
            formData.field_type === "SELECT" &&
            !formData.options.trim()
        ) {
            setError(
                "Please enter at least one dropdown option."
            );
            return;
        }

        try {
            setSaving(true);

            const dataToSend = {
                event_id: Number(
                    selectedEvent.event_id
                ),

                field_name:
                    formData.field_name.trim(),

                field_type:
                    formData.field_type,

                is_required:
                    Boolean(formData.is_required),

                display_order:
                    Number(formData.display_order) || 1,

                options:
                    formData.options
                        .split(",")
                        .map((option) => option.trim())
                        .filter(Boolean),
            };

            if (editingId) {
                await updateEventCustomField(
                    editingId,
                    dataToSend
                );

                setSuccess(
                    "Registration question updated successfully."
                );
            } else {
                await createEventCustomField(
                    dataToSend
                );

                setSuccess(
                    "Registration question added successfully."
                );
            }

            resetForm();

            await loadFields(
                selectedEvent.event_id
            );
        } catch (err) {
            console.error(
                "Failed to save custom field:",
                err
            );

            setError(
                err.message ||
                "Failed to save registration question."
            );
        } finally {
            setSaving(false);
        }
    };

    // ============================================================
    // EDIT
    // ============================================================

    const handleEdit = (field) => {
        setEditingId(field.field_id);

        setFormData({
            field_name:
                field.field_name || "",

            field_type:
                field.field_type || "TEXT",

            is_required:
                Boolean(field.is_required),

            display_order:
                field.display_order || 1,

            options:
                field.options?.options
                    ? field.options.options.join(", ")
                    : "",
        });

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    // ============================================================
    // DELETE
    // ============================================================

    const handleDelete = async (fieldId) => {
        const confirmed = await showConfirmDialog({
            title: "Delete registration question?",
            text: "This question will be permanently deleted.",
            confirmButtonText: "Delete",
        });

        if (!confirmed) {
            return;
        }

        try {
            setError("");
            setSuccess("");

            await deleteEventCustomField(fieldId);

            setSuccess(
                "Registration question deleted successfully."
            );
            await showSuccessToast("Registration question deleted successfully!");

            await loadFields(
                selectedEvent.event_id
            );
        } catch (err) {
            console.error(
                "Failed to delete custom field:",
                err
            );

            setError(
                err.message ||
                "Failed to delete registration question."
            );
            await showErrorAlert(
                "Delete failed",
                err.message || "Failed to delete registration question."
            );
        }
    };

    // ============================================================
    // DATE FORMAT
    // ============================================================

    const formatDate = (dateValue) => {
        if (!dateValue) {
            return "Date not available";
        }

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return dateValue;
        }

        return date.toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
            }
        );
    };

    // ============================================================
    // TIME FORMAT
    // ============================================================

    const formatTime = (dateValue) => {
        if (!dateValue) {
            return "";
        }

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "";
        }

        return date.toLocaleTimeString(
            "en-IN",
            {
                hour: "2-digit",
                minute: "2-digit",
            }
        );
    };

    // ============================================================
    // STATUS
    // ============================================================

    const getStatusClass = (status) => {
        const value =
            status?.toUpperCase() || "DRAFT";

        if (value === "PUBLISHED") {
            return "status-published";
        }

        if (value === "CANCELLED") {
            return "status-cancelled";
        }

        return "status-draft";
    };

    // ============================================================
    // LOADING EVENTS
    // ============================================================

    if (eventsLoading) {
        return (
            <div className="event-custom-fields-page">
                <div className="custom-fields-loading-page">
                    <div className="loading-spinner"></div>

                    <h3>Loading your events...</h3>

                    <p>
                        Please wait while we prepare your
                        event registration settings.
                    </p>
                </div>
            </div>
        );
    }

    // ============================================================
    // MAIN UI
    // ============================================================

    return (
        <div className="event-custom-fields-page">

            {/* ======================================================
          PAGE HEADER
      ====================================================== */}

            <div className="custom-fields-page-header">

                <div className="page-header-left">

                    <div className="page-header-icon">
                        <FileQuestion size={24} />
                    </div>

                    <div>
                        <h1>
                            Custom Registration Fields
                        </h1>

                        <p>
                            Create additional questions that
                            attendees answer during event
                            registration.
                        </p>
                    </div>

                </div>

                {selectedEvent && (
                    <div className="question-count-badge">
                        <ListChecks size={16} />

                        <span>
                            {fields.length}{" "}
                            {fields.length === 1
                                ? "Question"
                                : "Questions"}
                        </span>
                    </div>
                )}

            </div>


            {/* ======================================================
          EVENT SELECTOR
      ====================================================== */}

            <section className="event-selector-section">

                <div className="section-heading">

                    <div>
                        <h2>Select Event</h2>

                        <p>
                            Choose the event for which you
                            want to manage registration
                            questions.
                        </p>
                    </div>

                </div>


                <div
                    className="event-selector-wrapper"
                    ref={dropdownRef}
                >

                    {/* SELECTED EVENT BUTTON */}

                    <button
                        type="button"
                        className={`event-selector-trigger ${eventDropdownOpen
                                ? "dropdown-active"
                                : ""
                            }`}
                        onClick={() =>
                            setEventDropdownOpen(
                                (previous) => !previous
                            )
                        }
                    >

                        {selectedEvent ? (
                            <>

                                <div className="selected-event-icon">
                                    <CalendarDays size={21} />
                                </div>

                                <div className="selected-event-content">

                                    <span className="selected-event-label">
                                        Selected Event
                                    </span>

                                    <strong>
                                        {selectedEvent.title ||
                                            "Untitled Event"}
                                    </strong>

                                </div>

                                <div className="selected-event-meta">

                                    <span>
                                        {formatDate(
                                            selectedEvent.start_datetime ||
                                            selectedEvent.start_date ||
                                            selectedEvent.event_date
                                        )}
                                    </span>

                                    {selectedEvent.status && (
                                        <span
                                            className={`event-status ${getStatusClass(
                                                selectedEvent.status
                                            )}`}
                                        >
                                            {selectedEvent.status}
                                        </span>
                                    )}

                                </div>

                            </>
                        ) : (
                            <>

                                <div className="selected-event-icon empty">
                                    <CalendarDays size={21} />
                                </div>

                                <div className="selected-event-content">

                                    <span className="selected-event-label">
                                        Event
                                    </span>

                                    <strong>
                                        Select an event to continue
                                    </strong>

                                </div>

                            </>
                        )}

                        <ChevronDown
                            size={21}
                            className={`dropdown-chevron ${eventDropdownOpen
                                    ? "rotate"
                                    : ""
                                }`}
                        />

                    </button>


                    {/* DROPDOWN */}

                    {eventDropdownOpen && (
                        <div className="event-dropdown">

                            <div className="event-dropdown-header">

                                <div className="dropdown-title">
                                    <span>Your Events</span>

                                    <small>
                                        {events.length}{" "}
                                        {events.length === 1
                                            ? "event"
                                            : "events"}
                                    </small>
                                </div>

                                <button
                                    type="button"
                                    className="dropdown-close"
                                    onClick={() =>
                                        setEventDropdownOpen(false)
                                    }
                                >
                                    <X size={17} />
                                </button>

                            </div>


                            {/* SEARCH */}

                            <div className="event-search-box">

                                <Search size={18} />

                                <input
                                    type="text"
                                    placeholder="Search events..."
                                    value={eventSearch}
                                    onChange={(e) =>
                                        setEventSearch(
                                            e.target.value
                                        )
                                    }
                                    autoFocus
                                />

                                {eventSearch && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setEventSearch("")
                                        }
                                    >
                                        <X size={15} />
                                    </button>
                                )}

                            </div>


                            {/* EVENT LIST */}

                            <div className="event-dropdown-list">

                                {filteredEvents.length === 0 ? (
                                    <div className="no-events-found">

                                        <Search size={28} />

                                        <strong>
                                            No events found
                                        </strong>

                                        <span>
                                            Try another search term.
                                        </span>

                                    </div>
                                ) : (
                                    filteredEvents.map(
                                        (event) => {

                                            const isSelected =
                                                selectedEvent?.event_id ===
                                                event.event_id;

                                            return (
                                                <button
                                                    type="button"
                                                    key={event.event_id}
                                                    className={`event-option ${isSelected
                                                            ? "selected"
                                                            : ""
                                                        }`}
                                                    onClick={() =>
                                                        handleSelectEvent(
                                                            event
                                                        )
                                                    }
                                                >

                                                    <div className="event-option-icon">
                                                        <CalendarDays
                                                            size={18}
                                                        />
                                                    </div>

                                                    <div className="event-option-details">

                                                        <div className="event-option-title">
                                                            {event.title ||
                                                                "Untitled Event"}
                                                        </div>

                                                        <div className="event-option-info">

                                                            <span>
                                                                {formatDate(
                                                                    event.start_datetime ||
                                                                    event.start_date ||
                                                                    event.event_date
                                                                )}
                                                            </span>

                                                            {event.venue_name && (
                                                                <>
                                                                    <span className="info-dot">
                                                                        •
                                                                    </span>

                                                                    <span>
                                                                        {event.venue_name}
                                                                    </span>
                                                                </>
                                                            )}

                                                        </div>

                                                        <div className="event-option-bottom">

                                                            {event.category_name && (
                                                                <span className="event-category">
                                                                    {
                                                                        event.category_name
                                                                    }
                                                                </span>
                                                            )}

                                                            {event.status && (
                                                                <span
                                                                    className={`event-status ${getStatusClass(
                                                                        event.status
                                                                    )}`}
                                                                >
                                                                    {
                                                                        event.status
                                                                    }
                                                                </span>
                                                            )}

                                                        </div>

                                                    </div>

                                                    {isSelected && (
                                                        <CheckCircle2
                                                            size={20}
                                                            className="selected-check"
                                                        />
                                                    )}

                                                </button>
                                            );
                                        }
                                    )
                                )}

                            </div>

                        </div>
                    )}

                </div>

                {eventsError && (
                    <div className="selector-error">
                        <AlertCircle size={17} />
                        {eventsError}
                    </div>
                )}

                {events.length === 0 &&
                    !eventsError && (
                        <div className="no-events-card">

                            <div className="no-events-icon">
                                <CalendarDays size={26} />
                            </div>

                            <div>
                                <h3>
                                    No events available
                                </h3>

                                <p>
                                    Create an event first before
                                    adding custom registration
                                    questions.
                                </p>
                            </div>

                        </div>
                    )}

            </section>


            {/* ======================================================
          SELECTED EVENT SUMMARY
      ====================================================== */}

            {selectedEvent && (
                <section className="selected-event-card">

                    <div className="selected-event-card-left">

                        <div className="large-event-icon">
                            <CalendarDays size={24} />
                        </div>

                        <div>

                            <span className="summary-label">
                                MANAGING REGISTRATION FOR
                            </span>

                            <h2>
                                {selectedEvent.title}
                            </h2>

                            <div className="summary-details">

                                <span>
                                    <CalendarDays size={15} />

                                    {formatDate(
                                        selectedEvent.start_datetime ||
                                        selectedEvent.start_date ||
                                        selectedEvent.event_date
                                    )}
                                </span>

                                {(
                                    selectedEvent.start_datetime ||
                                    selectedEvent.start_date
                                ) && (
                                        <span>
                                            <Clock3 size={15} />

                                            {formatTime(
                                                selectedEvent.start_datetime ||
                                                selectedEvent.start_date
                                            )}
                                        </span>
                                    )}

                                {selectedEvent.venue_name && (
                                    <span>
                                        <MapPin size={15} />

                                        {selectedEvent.venue_name}
                                    </span>
                                )}

                            </div>

                        </div>

                    </div>

                    <div className="summary-status">

                        {selectedEvent.status && (
                            <span
                                className={`large-status ${getStatusClass(
                                    selectedEvent.status
                                )}`}
                            >
                                {selectedEvent.status}
                            </span>
                        )}

                    </div>

                </section>
            )}


            {/* ======================================================
          MESSAGES
      ====================================================== */}

            {error && (
                <div className="custom-fields-message error">
                    <AlertCircle size={18} />
                    <span>{error}</span>

                    <button
                        type="button"
                        onClick={() => setError("")}
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {success && (
                <div className="custom-fields-message success">
                    <CheckCircle2 size={18} />
                    <span>{success}</span>

                    <button
                        type="button"
                        onClick={() => setSuccess("")}
                    >
                        <X size={16} />
                    </button>
                </div>
            )}


            {/* ======================================================
          CONTENT - ONLY AFTER EVENT SELECTION
      ====================================================== */}

            {selectedEvent && (
                <div className="custom-fields-content">

                    {/* ==================================================
              FORM
          ================================================== */}

                    <section className="custom-field-form-card">

                        <div className="form-card-header">

                            <div className="form-card-title">

                                <div className="form-title-icon">
                                    {editingId ? (
                                        <Pencil size={19} />
                                    ) : (
                                        <Plus size={20} />
                                    )}
                                </div>

                                <div>

                                    <h2>
                                        {editingId
                                            ? "Edit Registration Question"
                                            : "Add Registration Question"}
                                    </h2>

                                    <p>
                                        {editingId
                                            ? "Update the selected registration question."
                                            : "Add a question that attendees should answer during registration."}
                                    </p>

                                </div>

                            </div>

                            {editingId && (
                                <button
                                    type="button"
                                    className="cancel-edit-button"
                                    onClick={resetForm}
                                >
                                    <X size={16} />
                                    Cancel
                                </button>
                            )}

                        </div>


                        <form
                            className="custom-field-form"
                            onSubmit={handleSubmit}
                        >

                            <div className="form-grid">

                                {/* FIELD NAME */}

                                <div className="form-group full-width">

                                    <label>
                                        Question / Field Name
                                        <span>*</span>
                                    </label>

                                    <input
                                        type="text"
                                        name="field_name"
                                        value={
                                            formData.field_name
                                        }
                                        onChange={handleChange}
                                        placeholder="e.g. College Name, Experience Level"
                                        maxLength={100}
                                        required
                                    />

                                    <small>
                                        Enter the question that
                                        attendees will see.
                                    </small>

                                </div>


                                {/* FIELD TYPE */}

                                <div className="form-group">

                                    <label>
                                        Field Type
                                        <span>*</span>
                                    </label>

                                    <select
                                        name="field_type"
                                        value={
                                            formData.field_type
                                        }
                                        onChange={handleChange}
                                    >
                                        <option value="TEXT">
                                            Text
                                        </option>

                                        <option value="NUMBER">
                                            Number
                                        </option>

                                        <option value="SELECT">
                                            Dropdown / Select
                                        </option>

                                        <option value="TEXTAREA">
                                            Long Text
                                        </option>

                                        <option value="DATE">
                                            Date
                                        </option>

                                        <option value="EMAIL">
                                            Email
                                        </option>

                                        <option value="PHONE">
                                            Phone
                                        </option>
                                    </select>

                                </div>


                                {/* DISPLAY ORDER */}

                                <div className="form-group">

                                    <label>
                                        Display Order
                                        <span>*</span>
                                    </label>

                                    <input
                                        type="number"
                                        name="display_order"
                                        min="1"
                                        value={
                                            formData.display_order
                                        }
                                        onChange={handleChange}
                                        required
                                    />

                                    <small>
                                        Controls the question order.
                                    </small>

                                </div>


                                {/* SELECT OPTIONS */}

                                {formData.field_type ===
                                    "SELECT" && (
                                        <div className="form-group full-width">

                                            <label>
                                                Dropdown Options
                                                <span>*</span>
                                            </label>

                                            <input
                                                type="text"
                                                name="options"
                                                value={
                                                    formData.options
                                                }
                                                onChange={handleChange}
                                                placeholder="Beginner, Intermediate, Advanced"
                                            />

                                            <small>
                                                Separate each option using
                                                a comma.
                                            </small>

                                        </div>
                                    )}

                            </div>


                            {/* REQUIRED */}

                            <label className="required-toggle">

                                <input
                                    type="checkbox"
                                    name="is_required"
                                    checked={
                                        formData.is_required
                                    }
                                    onChange={handleChange}
                                />

                                <span className="custom-checkbox">
                                    <CheckCircle2 size={14} />
                                </span>

                                <span className="required-content">

                                    <strong>
                                        Required question
                                    </strong>

                                    <small>
                                        Attendees must answer this
                                        question before registering.
                                    </small>

                                </span>

                            </label>


                            {/* BUTTONS */}

                            <div className="form-actions">

                                {editingId && (
                                    <button
                                        type="button"
                                        className="secondary-button"
                                        onClick={resetForm}
                                    >
                                        Cancel
                                    </button>
                                )}

                                <button
                                    type="submit"
                                    className="primary-button"
                                    disabled={saving}
                                >

                                    {saving ? (
                                        <>
                                            <span className="button-spinner"></span>
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            {editingId ? (
                                                <Pencil size={17} />
                                            ) : (
                                                <Plus size={18} />
                                            )}

                                            {editingId
                                                ? "Update Question"
                                                : "Add Question"}
                                        </>
                                    )}

                                </button>

                            </div>

                        </form>

                    </section>


                    {/* ==================================================
              EXISTING QUESTIONS
          ================================================== */}

                    <section className="existing-fields-section">

                        <div className="existing-fields-header">

                            <div>

                                <h2>
                                    Registration Questions
                                </h2>

                                <p>
                                    Questions currently shown to
                                    attendees during registration.
                                </p>

                            </div>

                            <div className="fields-total">
                                {fields.length}
                            </div>

                        </div>


                        {fieldsLoading ? (
                            <div className="fields-loading">

                                <div className="loading-spinner"></div>

                                <span>
                                    Loading registration
                                    questions...
                                </span>

                            </div>
                        ) : fields.length === 0 ? (

                            <div className="empty-fields">

                                <div className="empty-fields-icon">
                                    <FileQuestion size={28} />
                                </div>

                                <h3>
                                    No custom questions yet
                                </h3>

                                <p>
                                    Add your first registration
                                    question above. It will appear
                                    automatically on the attendee
                                    registration form.
                                </p>

                            </div>

                        ) : (

                            <div className="fields-list">

                                {fields
                                    .sort(
                                        (a, b) =>
                                            (a.display_order || 0) -
                                            (b.display_order || 0)
                                    )
                                    .map((field, index) => (

                                        <div
                                            key={field.field_id}
                                            className="custom-field-card"
                                        >

                                            <div className="field-order">
                                                {index + 1}
                                            </div>

                                            <div className="field-main">

                                                <div className="field-card-top">

                                                    <h3>
                                                        {field.field_name}
                                                    </h3>

                                                    {field.is_required && (
                                                        <span className="required-badge">
                                                            Required
                                                        </span>
                                                    )}

                                                </div>

                                                <div className="field-card-meta">

                                                    <span className="type-badge">
                                                        {field.field_type}
                                                    </span>

                                                    <span>
                                                        Order{" "}
                                                        {field.display_order}
                                                    </span>

                                                </div>

                                                {field.field_type ===
                                                    "SELECT" &&
                                                    field.options?.options && (
                                                        <div className="field-options">

                                                            <span>
                                                                Options:
                                                            </span>

                                                            <div className="option-pills">

                                                                {field.options.options.map(
                                                                    (
                                                                        option,
                                                                        optionIndex
                                                                    ) => (
                                                                        <span
                                                                            key={
                                                                                optionIndex
                                                                            }
                                                                        >
                                                                            {option}
                                                                        </span>
                                                                    )
                                                                )}

                                                            </div>

                                                        </div>
                                                    )}

                                            </div>


                                            <div className="field-actions">

                                                <button
                                                    type="button"
                                                    className="edit-field-button"
                                                    onClick={() =>
                                                        handleEdit(field)
                                                    }
                                                    title="Edit question"
                                                >
                                                    <Pencil size={17} />
                                                    <span>Edit</span>
                                                </button>

                                                <button
                                                    type="button"
                                                    className="delete-field-button"
                                                    onClick={() =>
                                                        handleDelete(
                                                            field.field_id
                                                        )
                                                    }
                                                    title="Delete question"
                                                >
                                                    <Trash2 size={17} />
                                                    <span>Delete</span>
                                                </button>

                                            </div>

                                        </div>

                                    ))}

                            </div>
                        )}

                    </section>

                </div>
            )}

        </div>
    );
};

export default EventCustomFields;