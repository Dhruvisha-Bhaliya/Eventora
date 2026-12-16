import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import {
  Activity,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  QrCode,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCheck,
  UserRoundCheck,
  UserX,
  Users,
} from "lucide-react";

import {
  checkInRegistration,
  createEventCheckInCode,
  getAttendanceEvents,
  getEventAttendance,
  updateAttendanceCutoff,
  updateAttendanceSettings,
} from "../../services/api";
import "../../styles/admin/Attendance.css";

const formatDate = (value) => {
  if (!value) return "Date not set";
  return new Date(value).toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const toDateTimeInput = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 16);
};

const Attendance = () => {
  const [searchParams] = useSearchParams();
  const requestedEventId = searchParams.get("event_id");
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState("");
  const [attendance, setAttendance] = useState(null);
  const [checkInCode, setCheckInCode] = useState(null);
  const [codeRemaining, setCodeRemaining] = useState(0);
  const [opensInput, setOpensInput] = useState("");
  const [cutoffInput, setCutoffInput] = useState("");
  const [search, setSearch] = useState("");
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingAttendance, setLoadingAttendance] = useState(false);
  const [savingSetting, setSavingSetting] = useState(false);
  const [savingCutoff, setSavingCutoff] = useState(false);
  const [checkingInId, setCheckingInId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [now, setNow] = useState(() => Date.now());

  const selectedEvent = events.find(
    (event) => String(event.event_id) === eventId
  );

  useEffect(() => {
    let active = true;

    const loadEvents = async () => {
      try {
        const eventList = await getAttendanceEvents();
        if (!active) return;

        setEvents(eventList);
        const defaultEvent =
          eventList.find(
            (event) => String(event.event_id) === requestedEventId
          ) ||
          eventList.find((event) => event.attendance_enabled) ||
          eventList[0];
        if (defaultEvent) {
          setEventId(String(defaultEvent.event_id));
          setOpensInput(
            toDateTimeInput(
              defaultEvent.attendance_opens_at || defaultEvent.start_datetime
            )
          );
          setCutoffInput(
            toDateTimeInput(
              defaultEvent.attendance_closes_at || defaultEvent.end_datetime
            )
          );
        }
      } catch (loadError) {
        if (active) setError(loadError.message);
      } finally {
        if (active) setLoadingEvents(false);
      }
    };

    loadEvents();
    return () => {
      active = false;
    };
  }, [requestedEventId]);

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  const refreshAttendance = useCallback(async (showLoading = false) => {
    if (!eventId) return;

    if (showLoading) setLoadingAttendance(true);
    try {
      const result = await getEventAttendance(eventId);
      setAttendance(result);
      setError("");
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      if (showLoading) setLoadingAttendance(false);
    }
  }, [eventId]);

  useEffect(() => {
    if (!eventId) return undefined;

    let active = true;
    const loadAttendance = async () => {
      try {
        const result = await getEventAttendance(eventId);
        if (active) {
          setAttendance(result);
          setEvents((currentEvents) =>
            currentEvents.map((event) =>
              event.event_id === result.event.event_id
                ? {
                    ...event,
                    attendance_opens_at: result.event.attendance_opens_at,
                    attendance_closes_at: result.event.attendance_closes_at,
                    check_in_open: result.event.check_in_open,
                  }
                : event
            )
          );
          setError("");
        }
      } catch (loadError) {
        if (active) setError(loadError.message);
      }
    };

    loadAttendance();
    const intervalId = window.setInterval(loadAttendance, 5000);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [eventId]);

  useEffect(() => {
    if (!selectedEvent?.attendance_enabled || !selectedEvent?.check_in_open) {
      return undefined;
    }

    let active = true;
    let refreshTimeoutId;
    const refreshCode = async () => {
      try {
        const code = await createEventCheckInCode(selectedEvent.event_id);
        if (active) {
          setCheckInCode(code);
          setCodeRemaining(code.refresh_in_seconds);
          refreshTimeoutId = window.setTimeout(
            refreshCode,
            code.refresh_in_seconds * 1000
          );
        }
      } catch (codeError) {
        if (active) {
          setCheckInCode(null);
          setError(codeError.message);
        }
      }
    };

    refreshCode();
    const countdownInterval = window.setInterval(() => {
      setCodeRemaining((remaining) => Math.max(remaining - 1, 0));
    }, 1000);

    return () => {
      active = false;
      window.clearTimeout(refreshTimeoutId);
      window.clearInterval(countdownInterval);
    };
  }, [
    selectedEvent?.event_id,
    selectedEvent?.attendance_enabled,
    selectedEvent?.check_in_open,
    selectedEvent?.attendance_closes_at,
  ]);

  const filteredAttendees = useMemo(() => {
    const attendees = attendance?.attendees || [];
    const query = search.trim().toLowerCase();
    if (!query) return attendees;

    return attendees.filter((attendee) =>
      [
        attendee.full_name,
        attendee.email,
        attendee.registration_number,
        attendee.ticket_number,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query))
    );
  }, [attendance, search]);

  const handleAttendanceToggle = async () => {
    if (!selectedEvent) return;

    const enabled = !selectedEvent.attendance_enabled;
    setSavingSetting(true);
    setError("");
    setNotice("");
    try {
      const result = await updateAttendanceSettings(
        selectedEvent.event_id,
        enabled
      );
      setEvents((currentEvents) =>
        currentEvents.map((event) =>
          event.event_id === selectedEvent.event_id
            ? {
                ...event,
                attendance_enabled: result.attendance_enabled,
                attendance_opens_at: result.attendance_opens_at,
                attendance_closes_at: result.attendance_closes_at,
                check_in_open: result.check_in_open,
              }
            : event
        )
      );
      setAttendance((current) =>
        current
          ? {
              ...current,
              event: {
                ...current.event,
                attendance_enabled: result.attendance_enabled,
                attendance_closes_at: result.attendance_closes_at,
                check_in_open: result.check_in_open,
              },
            }
          : current
      );
      setNotice(
        enabled
          ? "Attendance is on. Display the event QR so attendees can scan in."
          : "Attendance is off. Check-ins are paused for this event."
      );
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSavingSetting(false);
    }
  };

  const handleSaveCutoff = async (
    opensAt = opensInput,
    closesAt = cutoffInput
  ) => {
    if (!selectedEvent || !opensAt || !closesAt) {
      setError("Choose when check-in should open and close.");
      return;
    }

    const opensAtDate = new Date(opensAt);
    const closesAtDate = new Date(closesAt);
    if (
      Number.isNaN(opensAtDate.getTime()) ||
      Number.isNaN(closesAtDate.getTime())
    ) {
      setError("Enter valid check-in opening and closing times.");
      return;
    }
    if (closesAtDate <= opensAtDate) {
      setError("Check-in closing time must be after the opening time.");
      return;
    }

    setSavingCutoff(true);
    setError("");
    setNotice("");
    try {
      const result = await updateAttendanceCutoff(
        selectedEvent.event_id,
        opensAtDate.toISOString(),
        closesAtDate.toISOString()
      );
      setEvents((currentEvents) =>
        currentEvents.map((event) =>
          event.event_id === selectedEvent.event_id
            ? {
                ...event,
                attendance_opens_at: result.check_in_opens_at,
                attendance_closes_at: result.check_in_closes_at,
                check_in_open: result.check_in_open,
              }
            : event
        )
      );
      setAttendance((current) =>
        current
          ? {
              ...current,
              event: {
                ...current.event,
                attendance_opens_at: result.check_in_opens_at,
                attendance_closes_at: result.check_in_closes_at,
                check_in_open: result.check_in_open,
              },
            }
          : current
      );
      setOpensInput(toDateTimeInput(result.check_in_opens_at));
      setCutoffInput(toDateTimeInput(result.check_in_closes_at));
      setNotice(
        result.check_in_open
          ? `Check-in will be open from ${formatDate(result.check_in_opens_at)} to ${formatDate(result.check_in_closes_at)}.`
          : "This event's check-in time has passed; check-in is closed."
      );
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSavingCutoff(false);
    }
  };

  const handleResetCutoff = async () => {
    if (!selectedEvent) return;

    setSavingCutoff(true);
    setError("");
    setNotice("");
    try {
      const result = await updateAttendanceCutoff(
        selectedEvent.event_id,
        selectedEvent.start_datetime,
        selectedEvent.end_datetime
      );
      setEvents((currentEvents) =>
        currentEvents.map((event) =>
          event.event_id === selectedEvent.event_id
            ? {
                ...event,
                attendance_opens_at: result.check_in_opens_at,
                attendance_closes_at: result.check_in_closes_at,
                check_in_open: result.check_in_open,
              }
            : event
        )
      );
      setAttendance((current) =>
        current
          ? {
              ...current,
              event: {
                ...current.event,
                attendance_opens_at: result.check_in_opens_at,
                attendance_closes_at: result.check_in_closes_at,
                check_in_open: result.check_in_open,
              },
            }
          : current
      );
      setOpensInput(toDateTimeInput(result.check_in_opens_at));
      setCutoffInput(toDateTimeInput(result.check_in_closes_at));
      setNotice("Check-in will use the scheduled event start and end times.");
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSavingCutoff(false);
    }
  };

  const handleManualCheckIn = async (attendee) => {
    setCheckingInId(attendee.registration_id);
    setError("");
    setNotice("");
    try {
      const result = await checkInRegistration(
        selectedEvent.event_id,
        attendee.registration_id
      );
      setNotice(result.message);
      await refreshAttendance();
    } catch (checkInError) {
      setError(checkInError.message);
    } finally {
      setCheckingInId(null);
    }
  };

  const summary = attendance?.summary;

  return (
    <div className="attendance-page">
      <header className="attendance-page-header">
        <div className="attendance-heading">
          <div className="attendance-title-icon">
            <Activity size={25} />
          </div>
          <div>
            <div className="attendance-eyebrow">EVENT OPERATIONS</div>
            <h1>Attendance control room</h1>
            <p>Track arrivals and check people in as they reach your event.</p>
          </div>
        </div>
        <button
          type="button"
          className="attendance-refresh-btn"
          onClick={() => refreshAttendance(true)}
          disabled={!eventId || loadingAttendance}
        >
          <RefreshCw size={17} className={loadingAttendance ? "is-spinning" : ""} />
          Refresh
        </button>
      </header>

      {error && <div className="attendance-alert attendance-alert-error">{error}</div>}
      {notice && <div className="attendance-alert attendance-alert-success">{notice}</div>}

      {loadingEvents ? (
        <div className="attendance-loading">Loading your events...</div>
      ) : events.length === 0 ? (
        <section className="attendance-empty-events">
          <CalendarDays size={30} />
          <h2>No events to manage yet</h2>
          <p>Create an event first, then turn on attendance for the events that need check-in.</p>
        </section>
      ) : (
        <>
          <section className="attendance-event-panel">
            <div className="attendance-event-select">
              <label htmlFor="attendance-event">Choose an event</label>
              <select
                id="attendance-event"
                value={eventId}
                onChange={(event) => {
                  setEventId(event.target.value);
                  setSearch("");
                  setNotice("");
                  const nextEvent = events.find(
                    (item) => String(item.event_id) === event.target.value
                  );
                  setOpensInput(
                    toDateTimeInput(
                      nextEvent?.attendance_opens_at ||
                        nextEvent?.start_datetime
                    )
                  );
                  setCutoffInput(
                    toDateTimeInput(
                      nextEvent?.attendance_closes_at ||
                        nextEvent?.end_datetime
                    )
                  );
                }}
              >
                {events.map((event) => (
                  <option key={event.event_id} value={event.event_id}>
                    {event.title}
                    {event.attendance_enabled
                      ? event.check_in_open
                        ? " · Check-in open"
                          : new Date(event.attendance_opens_at || event.start_datetime).getTime() > now
                            ? " · Check-in not started"
                            : " · Check-in closed"
                      : " · Attendance off"}
                  </option>
                ))}
              </select>
              {selectedEvent && (
                <p>
                  <CalendarDays size={15} />
                  {selectedEvent.event_type} <span>·</span> {formatDate(selectedEvent.start_datetime)}
                </p>
              )}
            </div>

            {selectedEvent && (
              <div className="attendance-event-actions">
                <div
                  className={`attendance-live-pill ${
                    selectedEvent.attendance_enabled && selectedEvent.check_in_open
                      ? "is-live"
                      : "is-paused"
                  }`}
                >
                  <span />
                  {!selectedEvent.attendance_enabled
                    ? "Attendance off"
                    : selectedEvent.check_in_open
                      ? "Check-in open"
                      : new Date(
                          selectedEvent.attendance_opens_at ||
                            selectedEvent.start_datetime
                      ).getTime() > now
                        ? "Check-in not started"
                        : "Check-in closed"}
                </div>
                <button
                  type="button"
                  className={`attendance-toggle ${
                    selectedEvent.attendance_enabled ? "is-enabled" : ""
                  }`}
                  onClick={handleAttendanceToggle}
                  disabled={savingSetting}
                  aria-pressed={selectedEvent.attendance_enabled}
                >
                  <span className="attendance-toggle-knob" />
                  {savingSetting
                    ? "Saving..."
                    : selectedEvent.attendance_enabled
                      ? "Attendance on"
                      : "Enable attendance"}
                </button>
              </div>
            )}
          </section>

          {!selectedEvent?.attendance_enabled && (
            <div className="attendance-disabled-note">
              <ShieldCheck size={19} />
              Turn on attendance for this event to activate QR check-in and attendee tracking.
            </div>
          )}

          {selectedEvent && (
            <section className="attendance-event-qr-card">
              <div className="attendance-event-qr-copy">
                <span className="attendance-qr-eyebrow">EVENT CHECK-IN WINDOW</span>
                <h2>Choose when attendance check-in starts and ends</h2>
                <p>
                  Check-in opens at the event start and closes at the event end by default.
                  The server blocks QR and roster check-ins outside this window.
                </p>
                <div className="attendance-cutoff-control">
                  <label htmlFor="attendance-opens">Check-in opens at</label>
                  <div className="attendance-cutoff-input-row">
                    <input
                      id="attendance-opens"
                      type="datetime-local"
                      value={opensInput}
                      max={cutoffInput || undefined}
                      onChange={(event) => setOpensInput(event.target.value)}
                      disabled={savingCutoff}
                    />
                  </div>
                  <label htmlFor="attendance-cutoff">Check-in closes at</label>
                  <div className="attendance-cutoff-input-row">
                    <input
                      id="attendance-cutoff"
                      type="datetime-local"
                      value={cutoffInput}
                      min={opensInput || toDateTimeInput(selectedEvent.start_datetime)}
                      onChange={(event) => setCutoffInput(event.target.value)}
                      disabled={savingCutoff}
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveCutoff()}
                      disabled={savingCutoff || !opensInput || !cutoffInput}
                    >
                      {savingCutoff ? "Saving..." : "Save check-in window"}
                    </button>
                  </div>
                  <button
                    type="button"
                    className="attendance-cutoff-reset"
                    onClick={handleResetCutoff}
                    disabled={savingCutoff}
                  >
                    Use event schedule ({formatDate(selectedEvent.start_datetime)} – {formatDate(selectedEvent.end_datetime)})
                  </button>
                </div>
                <div className="attendance-qr-expiry">
                  {selectedEvent.attendance_enabled &&
                    selectedEvent.check_in_open && (
                      <span className="attendance-qr-live-dot" />
                    )}
                  {!selectedEvent.attendance_enabled ? (
                    <>Save the cutoff now; enable attendance when you are ready to accept check-ins.</>
                  ) : selectedEvent.check_in_open ? (
                    <>QR refreshes in <strong>{codeRemaining}s</strong>; check-in is open until {formatDate(selectedEvent.attendance_closes_at || selectedEvent.end_datetime)}.</>
                  ) : (
                    <>
                      {new Date(
                        selectedEvent.attendance_opens_at ||
                          selectedEvent.start_datetime
                      ).getTime() > now ? (
                        <>
                          Check-in starts {formatDate(
                            selectedEvent.attendance_opens_at ||
                              selectedEvent.start_datetime
                          )}.
                        </>
                      ) : (
                        <>
                          Check-in closed at {formatDate(
                            selectedEvent.attendance_closes_at ||
                              selectedEvent.end_datetime
                          )}.
                        </>
                      )}
                    </>
                  )}
                </div>
              </div>
              <div className="attendance-event-qr">
                {!selectedEvent.attendance_enabled ? (
                  <div className="attendance-qr-loading is-closed">
                    <ShieldCheck size={25} />
                    <strong>Attendance is off</strong>
                    <span>Enable it to open check-in.</span>
                  </div>
                ) : selectedEvent.check_in_open &&
                checkInCode?.event_id === selectedEvent.event_id ? (
                  <QRCodeCanvas
                    value={checkInCode.qr_payload}
                    size={168}
                    level="H"
                    includeMargin
                  />
                ) : (
                  <div
                    className={`attendance-qr-loading ${
                      selectedEvent.check_in_open ? "" : "is-closed"
                    }`}
                  >
                    {selectedEvent.check_in_open ? (
                      <>
                        <QrCode size={24} />
                        <span>Generating event QR...</span>
                      </>
                    ) : (
                      <>
                        <Clock3 size={25} />
                        <strong>Check-in closed</strong>
                        <span>Update the closing time to reopen.</span>
                      </>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}

          <section className="attendance-summary-grid">
            <article className="attendance-stat-card">
              <div className="attendance-stat-icon stat-registered"><Users size={20} /></div>
              <div>
                <span>Confirmed registrations</span>
                <strong>{summary?.total_registered ?? "—"}</strong>
                <small>Eligible to check in</small>
              </div>
            </article>
            <article className="attendance-stat-card">
              <div className="attendance-stat-icon stat-checked"><UserCheck size={20} /></div>
              <div>
                <span>Checked in</span>
                <strong>{summary?.checked_in ?? "—"}</strong>
                <small>Arrivals recorded live</small>
              </div>
            </article>
            <article className="attendance-stat-card">
              <div className="attendance-stat-icon stat-pending"><UserX size={20} /></div>
              <div>
                <span>Still expected</span>
                <strong>{summary?.not_checked_in ?? "—"}</strong>
                <small>Confirmed, not checked in</small>
              </div>
            </article>
            <article className="attendance-stat-card attendance-rate-card">
              <div className="attendance-rate-ring">
                <span>{summary ? `${summary.attendance_rate}%` : "—"}</span>
              </div>
              <div>
                <span>Arrival rate</span>
                <strong>{summary ? `${summary.attendance_rate}%` : "—"}</strong>
                <small>Of confirmed attendees</small>
              </div>
            </article>
          </section>

          <div className="attendance-content-grid">
            <section className="attendance-roster-card">
              <div className="attendance-card-header">
                <div>
                  <h2>Attendee check-in</h2>
                  <p>Search the guest list or check someone in without a QR pass.</p>
                </div>
                <label className="attendance-search">
                  <Search size={17} />
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Name, email or ticket"
                    aria-label="Search attendees"
                  />
                </label>
              </div>

              {loadingAttendance && !attendance ? (
                <div className="attendance-table-message">Loading attendee list...</div>
              ) : filteredAttendees.length === 0 ? (
                <div className="attendance-table-message">
                  {search ? "No attendees match that search." : "No confirmed registrations for this event yet."}
                </div>
              ) : (
                <div className="attendance-table-scroll">
                  <table className="attendance-table">
                    <thead>
                      <tr>
                        <th>Attendee</th>
                        <th>Pass</th>
                        <th>Arrival</th>
                        <th aria-label="Check-in action" />
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAttendees.map((attendee) => {
                        const checkedIn = attendee.attendance_status === "CHECKED_IN";
                        return (
                          <tr key={attendee.registration_id}>
                            <td>
                              <div className="attendee-cell">
                                <span className="attendee-avatar">
                                  {attendee.full_name?.charAt(0)?.toUpperCase() || "A"}
                                </span>
                                <span>
                                  <strong>{attendee.full_name}</strong>
                                  <small>{attendee.email}</small>
                                </span>
                              </div>
                            </td>
                            <td>
                              <span className={`attendance-pass ${attendee.ticket_number ? "has-pass" : ""}`}>
                                {attendee.ticket_number || "No QR pass"}
                              </span>
                            </td>
                            <td>
                              {checkedIn ? (
                                <span className="attendance-arrival-time">
                                  <CheckCircle2 size={15} />
                                  {formatDate(attendee.checked_in_at)}
                                </span>
                              ) : (
                                <span className="attendance-not-arrived">Not arrived</span>
                              )}
                            </td>
                            <td className="attendance-action-cell">
                              {checkedIn ? (
                                <span className="attendance-done"><Check size={15} /> Arrived</span>
                              ) : (
                                <button
                                  type="button"
                                  className="attendance-manual-checkin"
                                  onClick={() => handleManualCheckIn(attendee)}
                                  disabled={
                                    !selectedEvent.attendance_enabled ||
                                    !selectedEvent.check_in_open ||
                                    checkingInId === attendee.registration_id
                                  }
                                >
                                  <UserRoundCheck size={15} />
                                  {checkingInId === attendee.registration_id ? "Checking..." : "Check in"}
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
              <footer className="attendance-roster-footer">
                <span><Activity size={14} /> Updates automatically every 5 seconds</span>
                <span>{filteredAttendees.length} attendee{filteredAttendees.length === 1 ? "" : "s"}</span>
              </footer>
            </section>

            <aside className="attendance-arrivals-card">
              <div className="attendance-arrivals-heading">
                <div className="attendance-arrivals-icon"><Clock3 size={18} /></div>
                <div>
                  <h2>Live arrivals</h2>
                  <p>Most recent check-ins</p>
                </div>
                <span className="attendance-live-dot" />
              </div>
              {attendance?.recent_check_ins?.length ? (
                <ul className="attendance-arrivals-list">
                  {attendance.recent_check_ins.map((attendee) => (
                    <li key={attendee.registration_id}>
                      <span className="arrival-check"><Check size={15} /></span>
                      <span className="arrival-details">
                        <strong>{attendee.full_name}</strong>
                        <small>{formatDate(attendee.checked_in_at)}</small>
                      </span>
                      <span className="arrival-ticket">{attendee.ticket_number || "GUEST"}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="attendance-no-arrivals">
                  <UserCheck size={25} />
                  <strong>Waiting for the first arrival</strong>
                  <span>Successful scans and manual check-ins appear here.</span>
                </div>
              )}
            </aside>
          </div>

          <div className="attendance-smart-note">
            <ShieldCheck size={18} />
            <span>
              <strong>One guest, one check-in.</strong> Duplicate scans are rejected, and QR passes only work for the selected event.
            </span>
          </div>
        </>
      )}
    </div>
  );
};

export default Attendance;
