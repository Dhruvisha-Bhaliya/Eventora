import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import {
  CalendarDays,
  MapPin,
  Ticket,
  CreditCard,
  X,
  LoaderCircle,
  AlertCircle,
  ChevronRight,
  Clock3,
  Receipt,
  CheckCircle2,
  ArrowLeft,
  User,
  Mail,
  Phone,
  Users,
  Flag,
  ScanLine,
  Megaphone,
  Sparkles,
} from "lucide-react";

import {
  API_BASE_URL,
  getMyRegistrations,
  getMyRegistration,
  getEventRegistrationFields,
  getMyProfile,
  getPaymentStatus,
  getRegistrationTicket,
  getAuthToken,
  getMyAttendanceEvents,
  getEventAnnouncements,
} from "../../services/api";
import { showErrorAlert, showSuccessToast } from "../../utils/alerts";

import "../../styles/user/MyRegistrations.css";

const resolveImage = (url) => {
  if (!url) return null;
  return /^https?:\/\//i.test(url)
    ? url
    : `${API_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
};

const getInitials = (name = "") => {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
};

const formatEventType = (type) =>
  !type
    ? "Event"
    : String(type)
        .toLowerCase()
        .replace(/\b\w/g, (c) => c.toUpperCase());

const MyRegistration = () => {
  const navigate = useNavigate();

  const [registrations, setRegistrations] = useState([]);
  const [attendanceEvents, setAttendanceEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState("upcoming");

  // Detailed view states
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  const [registrationDetails, setRegistrationDetails] = useState(null);
  const [eventDetails, setEventDetails] = useState(null);
  const [profile, setProfile] = useState(null);
  const [payment, setPayment] = useState(null);
  const [ticketDetails, setTicketDetails] = useState(null);
  const [eventAnnouncements, setEventAnnouncements] = useState([]);
  const [announcementsLoading, setAnnouncementsLoading] = useState(false);
  const [announcementsError, setAnnouncementsError] = useState("");
  const [detailsLoading, setDetailsLoading] = useState(false);

  // Ticket Modal state (for quick ticket view)
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showTicketModal, setShowTicketModal] = useState(false);

  useEffect(() => {
    loadRegistrations();
  }, []);

  const loadRegistrations = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getMyRegistrations();
      setRegistrations(Array.isArray(data) ? data : []);
      try {
        setAttendanceEvents(await getMyAttendanceEvents());
      } catch (attendanceError) {
        console.warn("Could not load attendee check-in status:", attendanceError);
      }
    } catch (err) {
      console.error("Failed to load registrations:", err);
      setError(err.message || "Failed to load registrations.");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (value) => {
    if (!value) return "N/A";
    return new Date(value).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (value) => {
    if (!value) return "N/A";
    return new Date(value).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const isRegistrationClosed = () => {
        const deadline = eventDetails?.event?.registration_deadline;
        const eventEnd = eventDetails?.event?.end_datetime;

        return (
                (deadline && Date.now() >= new Date(deadline).getTime()) ||
                (eventEnd && Date.now() >= new Date(eventEnd).getTime())
            );
    };

  const formatCheckInTime = (value) => {
    if (!value) return "";
    return new Date(value).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatMoney = (amount, currency = "INR") => {
    return `${currency === "INR" ? "₹" : currency} ${Number(
      amount || 0
    ).toLocaleString("en-IN", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`;
  };

  const isPastEvent = (registration) => {
    const eventDate =
      registration.start_datetime || registration.event_start_datetime;
    if (!eventDate) return false;
    return new Date(eventDate) < new Date();
  };

  const upcomingRegistrations = registrations.filter(
    (registration) => !isPastEvent(registration)
  );

  const pastRegistrations = registrations.filter(
    (registration) => isPastEvent(registration)
  );

  const displayedRegistrations =
    activeTab === "upcoming" ? upcomingRegistrations : pastRegistrations;
  const attendanceForRegistration = (registrationId) =>
    attendanceEvents.find(
      (item) => item.registration_id === registrationId
    );
  const selectedTicketAttendance = attendanceForRegistration(
    selectedTicket?.registration_id
  );

  // ---------------------------------------------------------
  // Handle View Details (Loads complete info)
  // ---------------------------------------------------------
  const handleViewDetails = async (registration) => {
    try {
      setDetailsLoading(true);
      setError("");
      setSelectedRegistration(registration);
      setEventAnnouncements([]);
      setAnnouncementsError("");
      setAnnouncementsLoading(true);

      // 1. Registration specific details
      const registrationData = await getMyRegistration(registration.event_id);

      // 2. Complete event information (overview, sessions, speakers, food menu, etc.)
      const eventData = await getEventRegistrationFields(registration.event_id);
      try {
        const announcementData = await getEventAnnouncements(registration.event_id);
        setEventAnnouncements(announcementData.announcements || []);
      } catch (announcementError) {
        console.warn("Could not load event announcements:", announcementError);
        setAnnouncementsError("Event updates could not be loaded right now.");
      } finally {
        setAnnouncementsLoading(false);
      }

      // 3. Logged-in attendee profile
      let profileData = null;
      try {
        profileData = await getMyProfile();
        setProfile(profileData);
      } catch (profileError) {
        console.warn("Could not load attendee profile:", profileError);
      }

      // 4. Payment information
      let paymentData = null;
      if (registration.payment_id) {
        try {
          paymentData = await getPaymentStatus(registration.payment_id);
        } catch (paymentError) {
          console.warn("Could not load payment:", paymentError);
        }
      }

      // 5. Ticket
      let ticketData = null;
      const regId = registrationData?.registration_id || registration.registration_id;
      if (registrationData?.status === "CONFIRMED" && regId) {
        try {
          ticketData = await getRegistrationTicket(regId);
        } catch (ticketError) {
          console.warn("Ticket not available:", ticketError);
        }
      }

      setRegistrationDetails(registrationData);
      setEventDetails(eventData);
      setPayment(paymentData);
      setTicketDetails(ticketData?.ticket || ticketData);
    } catch (err) {
      console.error("Failed to load registration details:", err);
      setError(err.message || "Failed to load registration details.");
    } finally {
      setAnnouncementsLoading(false);
      setDetailsLoading(false);
    }
  };

  const handleBack = () => {
    setSelectedRegistration(null);
    setRegistrationDetails(null);
    setEventDetails(null);
    setProfile(null);
    setPayment(null);
    setTicketDetails(null);
    setEventAnnouncements([]);
    setAnnouncementsError("");
    setAnnouncementsLoading(false);
    setError("");
  };

  const handleOpenTicket = async (registrationId) => {
  try {
    const token = getAuthToken();

    // 1. Fetch Ticket Data
    const response = await fetch(
      `${API_BASE_URL}/tickets/registration/${registrationId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail || "Ticket not found");
    }

    const ticketObj = data?.ticket || data;
    setSelectedTicket(ticketObj);

    // 2. Fetch Event Details using event_id from ticket or list
    const eventId =
      ticketObj.event_id ||
      registrations.find((r) => r.registration_id === registrationId)?.event_id;

    if (eventId) {
      try {
        const fullEventData = await getEventRegistrationFields(eventId);
        setEventDetails(fullEventData);
      } catch (evErr) {
        console.warn("Could not load event details for ticket:", evErr);
      }
    }

    // 3. Ensure User Profile is loaded for Ticket Holder Name
    if (!profile) {
      try {
        const profileData = await getMyProfile();
        setProfile(profileData);
      } catch (pErr) {
        console.warn("Could not load profile:", pErr);
      }
    }

    setShowTicketModal(true);
    await showSuccessToast("Ticket loaded successfully!");
  } catch (err) {
    await showErrorAlert(
      "Ticket unavailable",
      err.message || "Could not load the ticket pass."
    );
  }
};

  if (loading) {
    return (
      <div className="my-registration-page">
        <div className="registration-loader">
          <LoaderCircle className="spinner" size={38} />
          <p>Loading your registrations...</p>
        </div>
      </div>
    );
  }

  if (error && !selectedRegistration) {
    return (
      <div className="my-registration-page">
        <div className="page-header">
          <h1>My Registrations</h1>
          <p>View and manage your registered events.</p>
        </div>
        <div className="registration-error">
          <AlertCircle size={19} />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="my-registration-page">
      {/* PAGE HEADER */}
      {!selectedRegistration && (
        <div className="registration-page-header">
          <div>
            <div className="small-page-label">Eventora</div>
            <h1>My Registrations</h1>
            <p>
              View and manage your registered events, tickets, and payment details.
            </p>
          </div>

          <button
            className="browse-events-btn"
            onClick={() => navigate("/events")}
          >
            Browse Events
            <ChevronRight size={17} />
          </button>
        </div>
      )}

      {/* =========================================================
          REGISTRATION DETAILS VIEW
          ========================================================= */}
      {selectedRegistration ? (
        <div className="registration-details-page">
          <div className="details-page-top">
            <button className="back-to-registrations" onClick={handleBack}>
              <ArrowLeft size={17} /> Back to My Registrations
            </button>

            <div className="details-page-heading">
              <div>
                <span className="details-eyebrow">EVENTORA REGISTRATION</span>
                <h1>Registration Details</h1>
                <p>View all information related to your event registration.</p>
              </div>

              <span
                className={`details-status ${String(
                  selectedRegistration.status || ""
                ).toLowerCase()}`}
              >
                {selectedRegistration.status === "CONFIRMED" && (
                  <CheckCircle2 size={15} />
                )}
                {selectedRegistration.status}
              </span>
            </div>
          </div>

          {!detailsLoading &&
                selectedRegistration.status === "PENDING_PAYMENT" &&
                isRegistrationClosed() && (
                    <div className="registration-deadline-warning">
                    <AlertCircle size={20} />
                    <div>
                        <strong>Registration Deadline Ended</strong>
                        <p>
                        The registration deadline has passed or the event has ended.
                        You can no longer complete payment for this event.
                        </p>
                    </div>
                    </div>
            )}

          {detailsLoading ? (
            <div className="registration-loader" style={{ minHeight: "300px" }}>
              <LoaderCircle className="spinner" size={38} />
              <p>Loading complete details...</p>
            </div>
          ) : (
            <>
              {/* EVENT HERO CARD */}
              <div className="registration-details-event-card">
                <div className="details-event-image">
                  {resolveImage(
                    eventDetails?.event?.banner_url ||
                      selectedRegistration.banner_url ||
                      selectedRegistration.event_banner
                  ) ? (
                    <img
                      src={resolveImage(
                        eventDetails?.event?.banner_url ||
                          selectedRegistration.banner_url ||
                          selectedRegistration.event_banner
                      )}
                      alt={
                        eventDetails?.event?.title ||
                        selectedRegistration.event_title ||
                        "Event"
                      }
                    />
                  ) : (
                    <div className="details-image-placeholder">
                      <CalendarDays size={40} />
                    </div>
                  )}
                </div>

                <div className="details-event-content">
                  <div className="hero-top-bar">
                    <span className="details-event-label">REGISTERED EVENT</span>
                    <span className="event-type-pill">
                      {formatEventType(eventDetails?.event?.event_type)}
                    </span>
                  </div>

                  <h2>
                    {eventDetails?.event?.title ||
                      selectedRegistration.event_title ||
                      selectedRegistration.title ||
                      `Event #${selectedRegistration.event_id}`}
                  </h2>

                  <div className="details-event-meta-pills">
                    <div className="meta-pill">
                      <CalendarDays size={15} />
                      <span>
                        {formatDate(
                          eventDetails?.event?.start_datetime ||
                            selectedRegistration.start_datetime
                        )}
                      </span>
                    </div>

                    <div className="meta-pill">
                      <Clock3 size={15} />
                      <span>
                        {formatTime(
                          eventDetails?.event?.start_datetime ||
                            selectedRegistration.start_datetime
                        )}
                      </span>
                    </div>

                    {(eventDetails?.event?.venue_name ||
                      selectedRegistration.venue_name) && (
                      <div className="meta-pill location-pill">
                        <MapPin size={15} />
                        <span>
                          {eventDetails?.event?.venue_name ||
                            selectedRegistration.venue_name}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* REGISTRATION NUMBER STRIP */}
              <div className="registration-number-strip">
                <div>
                  <span>Registration Number</span>
                  <strong>
                    {selectedRegistration.registration_number ||
                      registrationDetails?.registration_number ||
                      "N/A"}
                  </strong>
                </div>

                <div>
                  <span>Registration ID</span>
                  <strong>
                    #{selectedRegistration.registration_id ||
                      registrationDetails?.registration_id}
                  </strong>
                </div>

                <div>
                  <span>Status</span>
                  <strong className="green-text">
                    {selectedRegistration.status}
                  </strong>
                </div>
              </div>

              {attendanceForRegistration(selectedRegistration.registration_id)
                ?.attendance_enabled && (
                <section className="registration-attendance-status">
                  <div className="registration-attendance-icon">
                    <CheckCircle2 size={20} />
                  </div>
                  <div className="registration-attendance-copy">
                    <span>EVENT ENTRY CHECK-IN</span>
                    <strong>
                      {attendanceForRegistration(selectedRegistration.registration_id)
                        ?.checked_in
                        ? "Entry checked in"
                        : attendanceForRegistration(
                            selectedRegistration.registration_id
                          )?.check_in_open
                          ? "Entry check-in pending"
                          : "Check-in closed"}
                    </strong>
                    <small>
                      {attendanceForRegistration(selectedRegistration.registration_id)
                        ?.checked_in
                        ? `Recorded ${formatCheckInTime(
                            attendanceForRegistration(
                              selectedRegistration.registration_id
                            )?.checked_in_at
                          )}`
                        : attendanceForRegistration(
                            selectedRegistration.registration_id
                          )?.check_in_open
                          ? "At the venue, scan the displayed event QR or your Eventora ticket QR."
                          : `Check-in closed at ${formatCheckInTime(
                              attendanceForRegistration(
                                selectedRegistration.registration_id
                              )?.attendance_closes_at
                            )}.`}
                    </small>
                  </div>
                  {!attendanceForRegistration(selectedRegistration.registration_id)
                    ?.checked_in && (
                    <button
                      type="button"
                      className="registration-attendance-scan"
                      disabled={
                        !attendanceForRegistration(
                          selectedRegistration.registration_id
                        )?.check_in_open
                      }
                      onClick={() =>
                        navigate(
                          `/my-registration/attendance/scanner?event_id=${selectedRegistration.event_id}`
                        )
                      }
                    >
                      <ScanLine size={16} />
                      {attendanceForRegistration(
                        selectedRegistration.registration_id
                      )?.check_in_open
                        ? "Check in now"
                        : "Check-in closed"}
                    </button>
                  )}
                </section>
              )}

              {selectedRegistration.status === "CONFIRMED" && (
                <section className="attendee-event-pulse">
                  <div className="attendee-pulse-heading">
                    <span className="attendee-pulse-icon">
                      <Megaphone size={18} />
                    </span>
                    <div>
                      <span className="attendee-pulse-kicker">
                        DIRECT FROM YOUR ORGANIZER
                      </span>
                      <h2>Event Pulse</h2>
                    </div>
                    <span className="attendee-pulse-live">
                      <Sparkles size={12} />
                      LIVE UPDATES
                    </span>
                  </div>
                  {announcementsLoading ? (
                    <p className="attendee-pulse-empty">Checking for updates…</p>
                  ) : announcementsError ? (
                    <p className="attendee-pulse-empty">
                      {announcementsError}
                    </p>
                  ) : eventAnnouncements.length === 0 ? (
                    <p className="attendee-pulse-empty">
                      No organizer updates yet. New event information will appear here.
                    </p>
                  ) : (
                    <div className="attendee-pulse-list">
                      {eventAnnouncements.map((announcement) => (
                        <article
                          className="attendee-pulse-item"
                          key={announcement.announcement_id}
                        >
                          <span className="attendee-pulse-node" />
                          <div>
                            <time>
                              {new Date(announcement.created_at).toLocaleString(
                                "en-IN",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }
                              )}
                            </time>
                            <h3>{announcement.title}</h3>
                            <p>{announcement.message}</p>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {(registrationDetails?.sessions?.sessions || selectedRegistration.sessions?.sessions)?.length > 0 && (
                <section className="my-session-summary">
                  <div>
                    <span>SELECTED SESSIONS</span>
                    <strong>
                      {(registrationDetails?.sessions?.sessions || selectedRegistration.sessions.sessions)
                        .map((session) => session.session_name).join(", ")}
                    </strong>
                  </div>
                </section>
              )}

              {/* TWO COLUMN DETAILS LAYOUT */}
              <div className="registration-details-columns">
                {/* LEFT MAIN CONTENT */}
                <div className="registration-details-main">
                  {/* EVENT OVERVIEW */}
                  <section className="details-section">
                    <div className="details-section-header">
                      <div className="details-section-icon">
                        <CalendarDays size={18} />
                      </div>
                      <div>
                        <h3>Event Overview</h3>
                        <p>Details about the event you're registered for.</p>
                      </div>
                    </div>

                    <div style={{ paddingTop: "16px" }}>
                      <p style={{ color: "#405b53", lineHeight: "1.6", marginBottom: "16px" }}>
                        {eventDetails?.event?.description ||
                          "No event description available."}
                      </p>

                      <div className="details-information-grid">
                        <div className="detail-information-item">
                          <span>Type</span>
                          <strong>
                            {formatEventType(eventDetails?.event?.event_type)}
                          </strong>
                        </div>
                        <div className="detail-information-item">
                          <span>Capacity</span>
                          <strong>
                            {eventDetails?.event?.capacity || "N/A"}
                          </strong>
                        </div>
                        <div className="detail-information-item">
                          <span>Register by</span>
                          <strong>
                            {formatDate(
                              eventDetails?.event?.registration_deadline
                            )}
                          </strong>
                        </div>
                        <div className="detail-information-item">
                          <span>Address</span>
                          <strong>
                            {eventDetails?.event?.address || "N/A"}
                          </strong>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* PERSONAL DETAILS */}
                  <section className="details-section">
                    <div className="details-section-header">
                      <div className="details-section-icon">
                        <User size={18} />
                      </div>
                      <div>
                        <h3>Personal Details</h3>
                        <p>Information submitted during registration.</p>
                      </div>
                    </div>

                    <div className="details-information-grid">
                      <div className="detail-information-item">
                        <div className="detail-label-icon">
                          <User size={13} />
                          <span>Full Name</span>
                        </div>
                        <strong>
                          {profile?.full_name || "Not available"}
                        </strong>
                      </div>

                      <div className="detail-information-item">
                        <div className="detail-label-icon">
                          <Mail size={13} />
                          <span>Email Address</span>
                        </div>
                        <strong>
                          {profile?.email || "Not available"}
                        </strong>
                      </div>

                      <div className="detail-information-item">
                        <div className="detail-label-icon">
                          <Phone size={13} />
                          <span>Phone Number</span>
                        </div>
                        <strong>
                          {profile?.phone || "Not available"}
                        </strong>
                      </div>

                      <div className="detail-information-item">
                        <div className="detail-label-icon">
                          <Users size={13} />
                          <span>Number of Attendees</span>
                        </div>
                        <strong>1</strong>
                      </div>
                    </div>
                  </section>

                  {/* PAYMENT & REGISTRATION */}
                  <section className="details-section">
                    <div className="details-section-header">
                      <div className="details-section-icon">
                        <Receipt size={18} />
                      </div>
                      <div>
                        <h3>Payment & Registration</h3>
                        <p>Payment information associated with this registration.</p>
                      </div>
                    </div>

                    <div className="details-information-grid">
                      <div className="detail-information-item">
                        <span>Registration Number</span>
                        <strong>
                          {selectedRegistration.registration_number || "N/A"}
                        </strong>
                      </div>

                      <div className="detail-information-item">
                        <span>Registration ID</span>
                        <strong>#{selectedRegistration.registration_id}</strong>
                      </div>

                      <div className="detail-information-item">
                        <span>Amount Paid</span>
                        <strong className="amount-paid">
                          {formatMoney(
                            selectedRegistration.total_amount,
                            selectedRegistration.currency || "INR"
                          )}
                        </strong>
                      </div>

                      <div className="detail-information-item">
                        <span>Payment Status</span>
                        <strong className="payment-confirmed">
                          {selectedRegistration.status === "CONFIRMED"
                            ? "Payment Confirmed"
                            : selectedRegistration.status}
                        </strong>
                      </div>
                    </div>
                  </section>
                </div>

                {/* RIGHT SIDEBAR */}
                <aside className="registration-details-sidebar">
                  {/* STATUS CARD */}
                  <div className="registration-status-card">
                    <div className="status-card-icon">
                      <CheckCircle2 size={24} />
                    </div>
                    <h3>
                      {selectedRegistration.status === "CONFIRMED"
                        ? "Registration Confirmed"
                        : selectedRegistration.status}
                    </h3>
                    <p>
                      {selectedRegistration.status === "CONFIRMED"
                        ? "Your registration has been successfully confirmed."
                        : "Please check your registration status."}
                    </p>
                  </div>

                  {/* QUICK INFO */}
                  <div className="registration-quick-card">
                    <h3>Registration Summary</h3>

                    <div className="quick-row">
                      <span>Registration No.</span>
                      <strong>
                        {selectedRegistration.registration_number || "N/A"}
                      </strong>
                    </div>

                    <div className="quick-row">
                      <span>Amount Paid</span>
                      <strong className="quick-amount">
                        {formatMoney(
                          selectedRegistration.total_amount,
                          selectedRegistration.currency || "INR"
                        )}
                      </strong>
                    </div>

                    <div className="quick-row">
                      <span>Status</span>
                      <strong className="quick-confirmed">
                        {selectedRegistration.status}
                      </strong>
                    </div>
                  </div>

                  {/* TICKET CARD */}
                  {selectedRegistration.status === "CONFIRMED" && (
                    <div className="registration-ticket-card">
                      <div className="ticket-card-icon">
                        <Ticket size={21} />
                      </div>
                      <div>
                        <h3>Your Ticket</h3>
                        <p>Your official event pass is ready.</p>
                      </div>
                      <button
                        onClick={() =>
                          handleOpenTicket(
                            selectedRegistration.registration_id
                          )
                        }
                      >
                        <Ticket size={15} />
                        View Official Ticket
                      </button>
                    </div>
                  )}

                  {/* PAYMENT BUTTON */}
                  {selectedRegistration.status === "PENDING_PAYMENT" && (
                        <div className="registration-ticket-card pending-card">
                            <div className="ticket-card-icon pending">
                            <CreditCard size={21} />
                            </div>

                            <div>
                            <h3>
                                {isRegistrationClosed()
                                ? "Payment Closed"
                                : "Payment Pending"}
                            </h3>

                            <p>
                                {isRegistrationClosed()
                                ? "The registration deadline has passed. Payment is no longer available."
                                : "Complete your payment to confirm your registration."}
                            </p>
                            </div>

                            {!isRegistrationClosed() && (
                            <button
                                onClick={() =>
                                navigate(
                                    `/payment?registration_id=${selectedRegistration.registration_id}`
                                )
                                }
                            >
                                <CreditCard size={15} />
                                Complete Payment
                            </button>
                            )}
                        </div>
                    )}
                </aside>
              </div>

              {/* BOTTOM ACTIONS */}
              <div className="registration-details-bottom">
                <button
                  className="details-back-button"
                  onClick={handleBack}
                >
                  <ArrowLeft size={16} /> Back to My Registrations
                </button>

                {selectedRegistration.status === "CONFIRMED" && (
                  <button
                    className="details-ticket-button"
                    onClick={() =>
                      handleOpenTicket(
                        selectedRegistration.registration_id
                      )
                    }
                  >
                    <Ticket size={16} /> View Ticket Pass
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      ) : (
        <>
          {/* SUMMARY CARDS */}
          <div className="registration-summary">
            <div className="summary-card">
              <div className="summary-icon green">
                <CheckCircle2 size={20} />
              </div>
              <div>
                <span>Total Registrations</span>
                <strong>{registrations.length}</strong>
              </div>
            </div>

            <div className="summary-card">
              <div className="summary-icon gold">
                <CalendarDays size={20} />
              </div>
              <div>
                <span>Upcoming Events</span>
                <strong>{upcomingRegistrations.length}</strong>
              </div>
            </div>

            <div className="summary-card">
              <div className="summary-icon blue">
                <Ticket size={20} />
              </div>
              <div>
                <span>Confirmed Tickets</span>
                <strong>
                  {registrations.filter((r) => r.status === "CONFIRMED").length}
                </strong>
              </div>
            </div>
          </div>

          {/* TABS */}
          <div className="registration-tabs">
            <button
              className={activeTab === "upcoming" ? "active" : ""}
              onClick={() => setActiveTab("upcoming")}
            >
              Upcoming
              <span>{upcomingRegistrations.length}</span>
            </button>

            <button
              className={activeTab === "past" ? "active" : ""}
              onClick={() => setActiveTab("past")}
            >
              Past
              <span>{pastRegistrations.length}</span>
            </button>
          </div>

          {/* EMPTY STATE */}
          {displayedRegistrations.length === 0 ? (
            <div className="registration-empty">
              <div className="empty-ticket-icon">
                <Ticket size={30} />
              </div>
              <h3>
                {activeTab === "upcoming"
                  ? "No Upcoming Registrations"
                  : "No Past Registrations"}
              </h3>
              <p>
                {activeTab === "upcoming"
                  ? "You haven't registered for any upcoming events yet."
                  : "Your past event registrations will appear here."}
              </p>
              {activeTab === "upcoming" && (
                <button
                  className="primary-registration-btn"
                  onClick={() => navigate("/events")}
                >
                  Explore Events
                </button>
              )}
            </div>
          ) : (
            /* REGISTRATION LIST */
            <div className="registration-list">
              {displayedRegistrations.map((registration) => {
                const banner = resolveImage(
                  registration.banner_url || registration.event_banner
                );
                const eventTitle =
                  registration.event_title ||
                  registration.title ||
                  `Event #${registration.event_id}`;
                const eventDate =
                  registration.start_datetime ||
                  registration.event_start_datetime;
                const isConfirmed = registration.status === "CONFIRMED";
                const isPending = registration.status === "PENDING_PAYMENT";
                const isCancelled = registration.status === "CANCELLED";

                return (
                  <article
                    key={registration.registration_id}
                    className="registration-event-card"
                  >
                    {/* IMAGE */}
                    <div className="registration-event-image">
                      {banner ? (
                        <img src={banner} alt={eventTitle} />
                      ) : (
                        <div className="registration-image-placeholder">
                          <CalendarDays size={30} />
                        </div>
                      )}
                      <div className="image-overlay" />
                      <span
                        className={`event-status-badge ${String(
                          registration.status || ""
                        ).toLowerCase()}`}
                      >
                        {isConfirmed && <CheckCircle2 size={13} />}
                        {registration.status}
                      </span>
                    </div>

                    {/* CONTENT */}
                    <div className="registration-event-content">
                      <div className="event-main-info">
                        <div className="event-title-row">
                          <div>
                            <h2>{eventTitle}</h2>
                            <div className="event-date-line">
                              <CalendarDays size={15} />
                              <span>{formatDate(eventDate)}</span>
                              {eventDate && (
                                <>
                                  <span className="dot">•</span>
                                  <Clock3 size={14} />
                                  <span>{formatTime(eventDate)}</span>
                                </>
                              )}
                            </div>

                            {registration.venue_name && (
                              <div className="event-location-line">
                                <MapPin size={15} />
                                <span>{registration.venue_name}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* REGISTRATION INFO */}
                        <div className="registration-info-grid">
                          <div className="registration-info-item">
                            <span>Registration No.</span>
                            <strong>
                              {registration.registration_number || "N/A"}
                            </strong>
                          </div>

                          <div className="registration-info-item">
                            <span>Amount Paid</span>
                            <strong className="amount">
                              {formatMoney(
                                registration.total_amount,
                                registration.currency || "INR"
                              )}
                            </strong>
                          </div>

                          <div className="registration-info-item">
                            <span>Registration ID</span>
                            <strong className="muted-value">
                              #{registration.registration_id}
                            </strong>
                          </div>
                        </div>
                        {registration.sessions?.sessions?.length > 0 && (
                          <div className="my-registration-session-line">
                            <span>Selected sessions</span>
                            <strong>
                              {registration.sessions.sessions.map((session) => session.session_name).join(", ")}
                            </strong>
                            <small>
                              {registration.sessions.sessions.map((session) => (
                                `${session.session_name} (${formatMoney(session.price, registration.currency || "INR")})`
                              )).join(" · ")}
                            </small>
                          </div>
                        )}
                      </div>

                      {/* ACTIONS */}
                      <div className="registration-card-actions">
                        {isCancelled && (
                          <div className="cancelled-message">
                            Registration cancelled
                          </div>
                        )}

                        {isPending && (
                          <button
                            className="complete-payment-btn"
                            onClick={() =>
                              navigate(
                                `/payment?registration_id=${registration.registration_id}`
                              )
                            }
                          >
                            <CreditCard size={16} /> Complete Payment
                          </button>
                        )}

                        {isConfirmed && (
                          <button
                            className="ticket-pass-btn"
                            onClick={() =>
                              handleOpenTicket(registration.registration_id)
                            }
                          >
                            <Ticket size={16} /> View Ticket Pass
                          </button>
                        )}
                        {isConfirmed &&
                          attendanceForRegistration(registration.registration_id)
                            ?.attendance_enabled && (
                            <button
                              className="attendee-checkin-button"
                              disabled={
                                attendanceForRegistration(registration.registration_id)
                                  ?.checked_in ||
                                !attendanceForRegistration(registration.registration_id)
                                  ?.check_in_open
                              }
                              onClick={() =>
                                navigate(
                                  `/my-registration/attendance/scanner?event_id=${registration.event_id}`
                                )
                              }
                            >
                              {attendanceForRegistration(registration.registration_id)
                                ?.checked_in ? (
                                <><CheckCircle2 size={16} /> Entry checked in</>
                              ) : !attendanceForRegistration(registration.registration_id)
                                ?.check_in_open ? (
                                <><Clock3 size={16} /> Check-in closed</>
                              ) : (
                                <><ScanLine size={16} /> Check in</>
                              )}
                            </button>
                          )}

                        <button
                          className="view-registration-btn"
                          onClick={() => handleViewDetails(registration)}
                        >
                          View Details <ChevronRight size={15} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ================= OFFICIAL TICKET PASS MODAL ================= */}
{showTicketModal && selectedTicket && (
  <div
    className="ev-modal-overlay"
    onClick={() => setShowTicketModal(false)}
    style={{ backdropFilter: "blur(8px)", zIndex: 1000 }}
  >
    <div
      className="ev-modal"
      onClick={(e) => e.stopPropagation()}
      style={{
        maxWidth: "880px",
        width: "95%",
        padding: "1.75rem",
        borderRadius: "20px",
        background: "#ffffff",
        boxShadow: "0 25px 60px rgba(0,0,0,0.2)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1rem",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            color: "#4f46e5",
            fontWeight: "700",
            fontSize: "1.05rem",
          }}
        >
          <Ticket size={20} /> <span>Eventora Official Pass</span>
        </div>
        <button
          type="button"
          className="ev-icon-btn"
          onClick={() => setShowTicketModal(false)}
          style={{ width: "34px", height: "34px" }}
        >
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
              <span
                style={{
                  fontSize: "0.7rem",
                  fontWeight: "700",
                  letterSpacing: "1px",
                  color: "#64748b",
                }}
              >
                EVENT TICKET
              </span>
              <span className="tkt-event-category">
                {formatEventType(
                  eventDetails?.event?.event_type ||
                    selectedTicket.event_type ||
                    selectedRegistration?.event_type
                )}
              </span>
            </div>

            <h1 className="tkt-event-title">
              {eventDetails?.event?.title ||
                selectedTicket.event_title ||
                selectedRegistration?.event_title ||
                selectedRegistration?.title ||
                "Event Ticket"}
            </h1>
            <p className="tkt-event-desc">
              {eventDetails?.event?.description || selectedTicket.description
                ? (
                    eventDetails?.event?.description || selectedTicket.description
                  ).substring(0, 90) + "..."
                : "Join us for an immersive experience with industry leaders and experts."}
            </p>
            <div className="tkt-info-grid">
              <div className="tkt-info-block">
                <CalendarDays className="tkt-info-icon" size={18} />
                <div className="tkt-info-text">
                  <span>Date</span>
                  <strong>
                    {formatDate(
                      eventDetails?.event?.start_datetime ||
                        selectedTicket.start_datetime ||
                        selectedRegistration?.start_datetime
                    )}
                  </strong>
                </div>
              </div>

              <div className="tkt-info-block">
                <Clock3 className="tkt-info-icon" size={18} />
                <div className="tkt-info-text">
                  <span>Time</span>
                  <strong>
                    {formatTime(
                      eventDetails?.event?.start_datetime ||
                        selectedTicket.start_datetime ||
                        selectedRegistration?.start_datetime
                    ) || "10:00 AM"}
                  </strong>
                </div>
              </div>

              <div className="tkt-info-block">
                <MapPin className="tkt-info-icon" size={18} />
                <div className="tkt-info-text">
                  <span>Venue</span>
                  <strong>
                    {eventDetails?.event?.venue_name ||
                      selectedTicket.venue_name ||
                      selectedRegistration?.venue_name ||
                      "Main Arena"}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          {/* Details Strip */}
          <div>
            <div className="tkt-bottom-strip">
              <div className="tkt-holder-item">
                <span>Ticket Holder</span>
                <strong>
                  {profile?.full_name ||
                    selectedTicket.participant_name ||
                    "Attendee"}
                </strong>
              </div>
              <div className="tkt-holder-item">
                <span>Ticket Type</span>
                <strong>
                  {eventDetails?.event?.is_paid ||
                  selectedTicket.is_paid ||
                  selectedRegistration?.total_amount > 0
                    ? "General Admission"
                    : "Free Pass"}
                </strong>
              </div>
              <div className="tkt-holder-item">
                <span>Ticket No.</span>
                <strong style={{ fontFamily: "monospace" }}>
                  {selectedTicket.ticket_number}
                </strong>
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
              value={`EVENTORA:TICKET:${selectedTicket.qr_token}`}
              size={125}
              level="H"
              includeMargin={false}
            />
          </div>
          <div className="tkt-qr-label">
            {selectedTicketAttendance?.attendance_enabled
              ? "Your Event Entry Ticket QR"
              : "Scan for Entry"}
          </div>
          <small
            style={{
              color: "#64748b",
              fontSize: "0.7rem",
              marginTop: "4px",
            }}
          >
            {selectedTicketAttendance?.attendance_enabled
              ? "Scan here for self check-in or present at the gate."
              : "Present at Gate"}
          </small>
          {selectedTicketAttendance?.attendance_enabled && (
            <div className="ticket-attendance-state">
              <strong>
                {selectedTicketAttendance.checked_in
                  ? "Entry checked in"
                  : "Entry check-in pending"}
              </strong>
              <span>
                {selectedTicketAttendance.checked_in
                  ? formatCheckInTime(selectedTicketAttendance.checked_in_at)
                  : "Scan this ticket QR or the live event QR at the venue."}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div
        style={{
          display: "flex",
          gap: "1rem",
          marginTop: "1.25rem",
        }}
      >
        <button
          type="button"
          className="ev-btn"
          style={{
            flex: 1,
            background: "#f1f5f9",
            color: "#334155",
            border: "1px solid #cbd5e1",
            padding: "0.75rem",
            borderRadius: "10px",
            fontWeight: "600",
            fontSize: "0.9rem",
            cursor: "pointer",
          }}
          onClick={() => setShowTicketModal(false)}
        >
          Close
        </button>
        <button
          type="button"
          className="ev-primary-btn"
          style={{
            flex: 1,
            background: "#4f46e5",
            color: "white",
            border: "none",
            padding: "0.75rem",
            borderRadius: "10px",
            fontWeight: "600",
            fontSize: "0.9rem",
            cursor: "pointer",
          }}
          onClick={() => window.print()}
        >
          Download / Print Ticket
        </button>
      </div>
    </div>
  </div>
)}
    </div>
  );
};

export default MyRegistration;