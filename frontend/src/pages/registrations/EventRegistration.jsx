import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";

import MainLayout from "../../layouts/user/MainLayout";

import {
  getEventRegistrationFields,
  getMyRegistration,
  getMyTicket,
  createRegistration,
  getEventFoodMenu,
} from "../../services/api";

import "../../styles/user/EventRegistration.css";

const EventRegistration = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [fields, setFields] = useState([]);
  const [capabilities, setCapabilities] = useState({});

  const [fieldValues, setFieldValues] = useState({});

  const [registration, setRegistration] = useState(null);
  const [ticket, setTicket] = useState(null);

  const [foodMenu, setFoodMenu] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [mapOpen, setMapOpen] = useState(false);

  /*
   * ---------------------------------------------------------
   * Load registration page
   * ---------------------------------------------------------
   */
  useEffect(() => {
    loadRegistrationData();
  }, [eventId]);

  const loadRegistrationData = async () => {
    try {
      setLoading(true);
      setError("");

      /*
       * Load event + custom registration fields
       */
      const formData = await getEventRegistrationFields(eventId);

      setEvent(formData.event);
      setFields(formData.fields || []);
      setCapabilities(formData.capabilities || {});

      /*
       * Initialize custom field values
       */
      const initialValues = {};

      (formData.fields || []).forEach((field) => {
        initialValues[field.field_id] = "";
      });

      setFieldValues(initialValues);

      /*
       * Check whether user already registered
       */
      try {
        const existingRegistration =
          await getMyRegistration(eventId);

        if (existingRegistration?.registered) {
          setRegistration(existingRegistration);
          setSuccess(true);

          /*
           * Ticket should only be loaded when:
           * 1. event supports ticket
           * 2. registration is CONFIRMED
           */
          if (
            formData.capabilities?.ticket === true &&
            existingRegistration.status === "CONFIRMED"
          ) {
            try {
              const ticketData = await getMyTicket(
                existingRegistration.registration_id
              );

              setTicket(ticketData);
            } catch (ticketError) {
              /*
               * Ticket may not have been generated yet.
               * Do not break registration page.
               */
              setTicket(null);
            }
          }
        }
      } catch (registrationError) {
        /*
         * If user is not registered, continue normally.
         */
        setRegistration(null);
        setSuccess(false);
      }

      /*
       * Load food menu
       */
      try {
        const foodData = await getEventFoodMenu(eventId);

        setFoodMenu(foodData?.food_menu || []);
      } catch (foodError) {
        /*
         * Food menu is optional.
         * Do not stop registration page if no menu exists.
         */
        setFoodMenu([]);
      }
    } catch (err) {
      console.error(err);

      setError(
        err.message || "Failed to load registration page."
      );
    } finally {
      setLoading(false);
    }
  };

  /*
   * ---------------------------------------------------------
   * Field change
   * ---------------------------------------------------------
   */
  const handleFieldChange = (fieldId, value) => {
    setFieldValues((previous) => ({
      ...previous,
      [fieldId]: value,
    }));
  };

  /*
   * ---------------------------------------------------------
   * Submit registration
   * ---------------------------------------------------------
   */
  const handleRegister = async (e) => {
    e.preventDefault();

    if (!event) {
      return;
    }

    setError("");

    /*
     * Validate required fields
     */
    for (const field of fields) {
      if (field.is_required) {
        const value = fieldValues[field.field_id];

        if (
          value === undefined ||
          value === null ||
          String(value).trim() === ""
        ) {
          setError(
            `Please enter ${field.field_name}.`
          );

          return;
        }
      }
    }

    try {
      setSubmitting(true);

      /*
       * IMPORTANT:
       *
       * createRegistration(
       *    eventId,
       *    fieldValues
       * )
       */
      const result = await createRegistration(
        Number(eventId),
        fieldValues
      );

      console.log("Registration result:", result);

      /*
       * Convert API response into registration object
       */
      const newRegistration = {
        registered: true,
        registration_id: result.registration_id,
        registration_number:
          result.registration_number,
        event_id: result.event_id,
        participant_id: result.participant_id,
        status: result.status,
        total_amount: result.total_amount,
      };

      setRegistration(newRegistration);

      setSuccess(true);

      /*
       * Ticket is NOT generated here for PENDING_PAYMENT.
       *
       * Ticket should only exist after payment confirmation.
       */
      if (
        result.status === "CONFIRMED" &&
        capabilities.ticket === true
      ) {
        try {
          const ticketData = await getMyTicket(
            result.registration_id
          );

          setTicket(ticketData);
        } catch (ticketError) {
          setTicket(null);
        }
      } else {
        setTicket(null);
      }

      /*
       * Scroll to success section
       */
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (err) {
      console.error(err);

      setError(
        err.message || "Registration failed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  /*
   * ---------------------------------------------------------
   * Helpers
   * ---------------------------------------------------------
   */

  const isRSVPEvent = () => {
    const type = event?.event_type?.toUpperCase();

    return (
      type === "WEDDING" ||
      type === "BIRTHDAY" ||
      type === "SOCIAL"
    );
  };

  const formatEventType = (type) => {
    if (!type) return "";

    return type
      .toLowerCase()
      .replace(/\b\w/g, (char) =>
        char.toUpperCase()
      );
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return "";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return dateValue;
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (dateValue) => {
    if (!dateValue) return "";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "";
    }

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatPrice = () => {
    if (!event) return "";

    const amount = Number(event.price || 0);

    return `${event.currency || "INR"} ${amount.toFixed(2)}`;
  };

  const getFieldOptions = (field) => {
    if (!field?.options) {
      return [];
    }

    if (Array.isArray(field.options)) {
      return field.options;
    }

    if (Array.isArray(field.options.options)) {
      return field.options.options;
    }

    return [];
  };

  /*
   * ---------------------------------------------------------
   * Map
   * ---------------------------------------------------------
   */

  const openMap = () => {
    if (
      event?.latitude === null ||
      event?.latitude === undefined ||
      event?.longitude === null ||
      event?.longitude === undefined
    ) {
      return;
    }

    setMapOpen(true);
  };

  const getMapEmbedUrl = () => {
    if (!event?.latitude || !event?.longitude) {
      return "";
    }

    const latitude = event.latitude;
    const longitude = event.longitude;

    return `https://www.openstreetmap.org/export/embed.html?bbox=${Number(longitude) - 0.01
      },${Number(latitude) - 0.01
      },${Number(longitude) + 0.01
      },${Number(latitude) + 0.01
      }&layer=mapnik&marker=${latitude},${longitude}`;
  };

  /*
   * ---------------------------------------------------------
   * Loading
   * ---------------------------------------------------------
   */

  if (loading) {
    return (
      <MainLayout>
        <div className="registration-page">
          <div className="registration-loading">
            <div className="loading-spinner"></div>
            <p>Loading registration page...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  /*
   * ---------------------------------------------------------
   * Error
   * ---------------------------------------------------------
   */

  if (error && !event) {
    return (
      <MainLayout>
        <div className="registration-page">
          <div className="registration-error-card">
            <div className="error-icon">!</div>

            <h2>Unable to Load Registration</h2>

            <p>{error}</p>

            <button
              type="button"
              className="primary-button"
              onClick={() => navigate("/events")}
            >
              Browse Events
            </button>
          </div>
        </div>
      </MainLayout>
    );
  }

  /*
   * ---------------------------------------------------------
   * SUCCESS PAGE
   * ---------------------------------------------------------
   */

  if (success && registration && event) {
    const isPendingPayment =
      registration.status === "PENDING_PAYMENT";

    const isConfirmed =
      registration.status === "CONFIRMED";

    const rsvpEvent = isRSVPEvent();

    return (
      <MainLayout>
        <div className="registration-page">
          <div className="registration-success-container">

            {/* Success Header */}
            <div className="success-header">

              <div
                className={`success-icon ${isPendingPayment
                  ? "pending-icon"
                  : ""
                  }`}
              >
                {isPendingPayment ? "₹" : "✓"}
              </div>

              {isPendingPayment ? (
                <>
                  <h1>Registration Created</h1>

                  <p>
                    Your registration has been created,
                    but payment confirmation is still
                    pending.
                  </p>
                </>
              ) : isConfirmed ? (
                <>
                  <h1>
                    {rsvpEvent
                      ? "RSVP Confirmed"
                      : "Registration Confirmed"}
                  </h1>

                  <p>
                    {rsvpEvent
                      ? `Your RSVP for ${event.title} has been confirmed.`
                      : `You are successfully registered for ${event.title}.`}
                  </p>
                </>
              ) : (
                <>
                  <h1>Registration Status</h1>

                  <p>
                    Your registration status is{" "}
                    <strong>
                      {registration.status}
                    </strong>
                    .
                  </p>
                </>
              )}
            </div>

            {/* Event Card */}
            <div className="success-event-card">

              {event.banner_url && (
                <div className="success-event-image">
                  <img
                    src={
                      event.banner_url.startsWith("http")
                        ? event.banner_url
                        : `http://localhost:8000${event.banner_url}`
                    }
                    alt={event.title}
                  />
                </div>
              )}

              <div className="success-event-content">

                <span className="event-type-badge">
                  {formatEventType(event.event_type)}
                </span>

                <h2>{event.title}</h2>

                <div className="success-event-meta">

                  <div>
                    <span className="meta-label">
                      Date
                    </span>

                    <strong>
                      {formatDate(
                        event.start_datetime
                      )}
                    </strong>
                  </div>

                  <div>
                    <span className="meta-label">
                      Time
                    </span>

                    <strong>
                      {formatTime(
                        event.start_datetime
                      )}
                    </strong>
                  </div>

                  {event.venue_name && (
                    <div>
                      <span className="meta-label">
                        Venue
                      </span>

                      <strong>
                        {event.venue_name}
                      </strong>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Registration Details */}
            <div className="registration-details-card">

              <div className="section-heading">
                <h2>Registration Details</h2>
              </div>

              <div className="registration-details-grid">

                <div className="registration-detail">
                  <span>
                    Registration Number
                  </span>

                  <strong>
                    {registration.registration_number}
                  </strong>
                </div>

                <div className="registration-detail">
                  <span>Status</span>

                  <strong
                    className={`status-${String(
                      registration.status
                    ).toLowerCase()}`}
                  >
                    {registration.status}
                  </strong>
                </div>

                <div className="registration-detail">
                  <span>Amount</span>

                  <strong>
                    {event.currency || "INR"}{" "}
                    {Number(
                      registration.total_amount || 0
                    ).toFixed(2)}
                  </strong>
                </div>
              </div>
            </div>

            {/* PAYMENT PENDING */}
            {/* PAYMENT PENDING */}
            {isPendingPayment && (
              <div className="payment-pending-card">

                <div className="payment-pending-icon">
                  ₹
                </div>

                <div className="payment-pending-content">

                  <h2>Payment Pending</h2>

                  <p>
                    Your registration has been created.
                    Please complete the payment to confirm
                    your registration.
                  </p>

                  <div className="payment-summary">

                    <span>Amount to Pay</span>

                    <strong>
                      {event.currency || "INR"}{" "}
                      {Number(
                        registration.total_amount || 0
                      ).toFixed(2)}
                    </strong>

                  </div>

                  <button
                    type="button"
                    className="proceed-payment-button"
                    onClick={() => {
                      window.location.href =
                        "http://localhost:3000/payment";
                    }}
                  >
                    Proceed to Payment
                  </button>

                  <p className="payment-security-note">
                    🔒 You will be redirected to the secure payment page.
                  </p>

                </div>
              </div>
            )}

            {/* CONFIRMED BUT TICKET NOT GENERATED */}
            {isConfirmed &&
              capabilities.ticket === true &&
              !ticket && (
                <div className="ticket-pending-card">

                  <div className="ticket-pending-icon">
                    🎟
                  </div>

                  <div>
                    <h2>Ticket Processing</h2>

                    <p>
                      Your registration is confirmed.
                      Your ticket is not available yet.
                    </p>

                    <p>
                      Please check again shortly.
                    </p>
                  </div>
                </div>
              )}

            {/* TICKET */}
            {isConfirmed &&
              capabilities.ticket === true &&
              ticket && (
                <div className="ticket-section">

                  <div className="ticket-section-header">
                    <div>
                      <span className="section-label">
                        YOUR DIGITAL TICKET
                      </span>

                      <h2>Event Ticket</h2>
                    </div>

                    <span className="ticket-active-badge">
                      ACTIVE
                    </span>
                  </div>

                  <div className="digital-ticket">

                    {/* Left side */}
                    <div className="ticket-left">

                      <div className="ticket-brand">
                        EVENTORA
                      </div>

                      <h3>{event.title}</h3>

                      <div className="ticket-info-grid">

                        <div>
                          <span>
                            Ticket Number
                          </span>

                          <strong>
                            {ticket.ticket_number}
                          </strong>
                        </div>

                        <div>
                          <span>
                            Registration
                          </span>

                          <strong>
                            {
                              registration.registration_number
                            }
                          </strong>
                        </div>

                        <div>
                          <span>Date</span>

                          <strong>
                            {formatDate(
                              event.start_datetime
                            )}
                          </strong>
                        </div>

                        <div>
                          <span>Time</span>

                          <strong>
                            {formatTime(
                              event.start_datetime
                            )}
                          </strong>
                        </div>

                        {event.venue_name && (
                          <div className="ticket-full-width">
                            <span>Venue</span>

                            <strong>
                              {event.venue_name}
                            </strong>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Ticket separator */}
                    <div className="ticket-separator">
                      <span></span>
                    </div>

                    {/* Right QR */}
                    <div className="ticket-right">

                      <div className="qr-box">

                        <QRCodeCanvas
                          value={`EVENTORA:TICKET:${ticket.qr_token}`}
                          size={150}
                          level="H"
                        />
                      </div>

                      <p>
                        Scan this QR code at
                        entry
                      </p>
                    </div>
                  </div>
                </div>
              )}

            {/* NO TICKET */}
            {isConfirmed &&
              capabilities.ticket === false &&
              !rsvpEvent && (
                <div className="no-ticket-card">

                  <div className="no-ticket-icon">
                    ✓
                  </div>

                  <div>
                    <h2>
                      Registration Confirmed
                    </h2>

                    <p>
                      Your registration is confirmed.
                      No digital ticket is required for
                      this event.
                    </p>
                  </div>
                </div>
              )}

            {/* RSVP */}
            {isConfirmed && rsvpEvent && (
              <div className="rsvp-confirmed-card">

                <div className="rsvp-icon">
                  ✓
                </div>

                <div>
                  <h2>RSVP Confirmed</h2>

                  <p>
                    Thank you for confirming your
                    attendance.
                  </p>
                </div>
              </div>
            )}

            {/* Event Location */}
            {event.address && (
              <div className="location-card">

                <div className="section-heading">
                  <h2>Event Location</h2>
                </div>

                <div className="location-content">

                  <div>
                    <h3>
                      {event.venue_name ||
                        "Event Venue"}
                    </h3>

                    <p>{event.address}</p>
                  </div>

                  {event.latitude &&
                    event.longitude && (
                      <button
                        type="button"
                        className="map-button"
                        onClick={openMap}
                      >
                        View Map
                      </button>
                    )}
                </div>
              </div>
            )}

            {/* Food Menu */}
            {foodMenu.length > 0 && (
              <div className="food-menu-card">

                <div className="section-heading">
                  <h2>Food Menu</h2>

                  <p>
                    Food and menu details for this
                    event.
                  </p>
                </div>

                <div className="food-menu-list">

                  {foodMenu.map((food) => (
                    <div
                      className="food-item"
                      key={food.menu_id}
                    >
                      <div className="food-item-main">

                        <div>
                          <span className="food-category">
                            {food.food_category}
                          </span>

                          <h3>
                            {food.item_name}
                          </h3>

                          {food.description && (
                            <p>
                              {food.description}
                            </p>
                          )}
                        </div>

                        <div className="food-item-right">

                          {food.is_vegetarian && (
                            <span className="veg-badge">
                              Vegetarian
                            </span>
                          )}

                          <strong>
                            {event.currency ||
                              "INR"}{" "}
                            {Number(
                              food.price || 0
                            ).toFixed(2)}
                          </strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="registration-actions">

              <button
                type="button"
                className="primary-button"
                onClick={() =>
                  navigate("/events")
                }
              >
                Browse More Events
              </button>
            </div>
          </div>

          {/* Map Modal */}
          {mapOpen &&
            event.latitude &&
            event.longitude && (
              <div
                className="map-modal-overlay"
                onClick={() =>
                  setMapOpen(false)
                }
              >
                <div
                  className="map-modal"
                  onClick={(e) =>
                    e.stopPropagation()
                  }
                >

                  <div className="map-modal-header">

                    <div>
                      <h2>
                        {event.venue_name ||
                          "Event Location"}
                      </h2>

                      <p>
                        {event.address}
                      </p>
                    </div>

                    <button
                      type="button"
                      className="map-close-button"
                      onClick={() =>
                        setMapOpen(false)
                      }
                    >
                      ×
                    </button>
                  </div>

                  <div className="map-container">

                    <iframe
                      title="Event Location"
                      src={getMapEmbedUrl()}
                      width="100%"
                      height="450"
                      style={{
                        border: 0,
                      }}
                      loading="lazy"
                    ></iframe>
                  </div>
                </div>
              </div>
            )}
        </div>
      </MainLayout>
    );
  }

  /*
   * ---------------------------------------------------------
   * REGISTRATION FORM
   * ---------------------------------------------------------
   */

  return (
    <MainLayout>
      <div className="registration-page">

        {/* Error */}
        {error && (
          <div className="registration-alert">
            <span>!</span>
            <p>{error}</p>
          </div>
        )}

        {/* Hero */}
        <div className="event-hero-card">

          {event.banner_url && (
            <div className="event-hero-image">
              <img
                src={
                  event.banner_url.startsWith("http")
                    ? event.banner_url
                    : `http://localhost:8000${event.banner_url}`
                }
                alt={event.title}
              />
            </div>
          )}

          <div className="event-hero-content">

            <span className="event-type-badge">
              {formatEventType(event.event_type)}
            </span>

            <h1>{event.title}</h1>

            {event.description && (
              <p className="event-description">
                {event.description}
              </p>
            )}

            <div className="hero-meta">

              <div className="hero-meta-item">
                <span>📅</span>

                <div>
                  <small>Date</small>

                  <strong>
                    {formatDate(
                      event.start_datetime
                    )}
                  </strong>
                </div>
              </div>

              <div className="hero-meta-item">
                <span>🕐</span>

                <div>
                  <small>Time</small>

                  <strong>
                    {formatTime(
                      event.start_datetime
                    )}{" "}
                    -
                    {formatTime(
                      event.end_datetime
                    )}
                  </strong>
                </div>
              </div>

              {event.venue_name && (
                <div className="hero-meta-item">
                  <span>📍</span>

                  <div>
                    <small>Venue</small>

                    <strong>
                      {event.venue_name}
                    </strong>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="registration-content-grid">

          {/* LEFT */}
          <div className="registration-main">

            {/* Event Information */}
            <div className="content-card">

              <div className="section-heading">
                <h2>Event Information</h2>
              </div>

              <div className="event-info-list">

                <div>
                  <span>Event Type</span>
                  <strong>
                    {formatEventType(
                      event.event_type
                    )}
                  </strong>
                </div>

                <div>
                  <span>Capacity</span>
                  <strong>
                    {event.capacity} people
                  </strong>
                </div>

                {event.address && (
                  <div>
                    <span>Location</span>
                    <strong>
                      {event.address}
                    </strong>
                  </div>
                )}

                {event.registration_deadline && (
                  <div>
                    <span>
                      Registration Deadline
                    </span>

                    <strong>
                      {formatDate(
                        event.registration_deadline
                      )}
                    </strong>
                  </div>
                )}
              </div>

              {event.latitude &&
                event.longitude && (
                  <button
                    type="button"
                    className="map-button"
                    onClick={openMap}
                  >
                    📍 View Event Location
                  </button>
                )}
            </div>

            {/* Food Menu */}
            {foodMenu.length > 0 && (
              <div className="content-card">

                <div className="section-heading">
                  <h2>Food Menu</h2>

                  <p>
                    Available food items for this
                    event.
                  </p>
                </div>

                <div className="food-menu-list">

                  {foodMenu.map((food) => (
                    <div
                      className="food-item"
                      key={food.menu_id}
                    >
                      <div className="food-item-main">

                        <div>
                          <span className="food-category">
                            {food.food_category}
                          </span>

                          <h3>
                            {food.item_name}
                          </h3>

                          {food.description && (
                            <p>
                              {food.description}
                            </p>
                          )}
                        </div>

                        <div className="food-item-right">

                          {food.is_vegetarian && (
                            <span className="veg-badge">
                              Vegetarian
                            </span>
                          )}

                          <strong>
                            {event.currency ||
                              "INR"}{" "}
                            {Number(
                              food.price || 0
                            ).toFixed(2)}
                          </strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Registration Form */}
            <form
              className="content-card registration-form"
              onSubmit={handleRegister}
            >

              <div className="section-heading">
                <h2>
                  {isRSVPEvent()
                    ? "RSVP Details"
                    : "Registration Details"}
                </h2>

                <p>
                  Please provide the required
                  information below.
                </p>
              </div>

              {fields.length > 0 ? (
                <div className="dynamic-fields">

                  {[...fields]
                    .sort(
                      (a, b) =>
                        (a.display_order || 1) -
                        (b.display_order || 1)
                    )
                    .map((field) => {

                      const value =
                        fieldValues[
                        field.field_id
                        ] ?? "";

                      const fieldType =
                        String(
                          field.field_type || "TEXT"
                        ).toUpperCase();

                      const options =
                        getFieldOptions(field);

                      return (
                        <div
                          className="registration-field"
                          key={field.field_id}
                        >

                          <label>
                            {field.field_name}

                            {field.is_required && (
                              <span className="required-star">
                                *
                              </span>
                            )}
                          </label>

                          {fieldType ===
                            "TEXTAREA" ? (
                            <textarea
                              value={value}
                              onChange={(e) =>
                                handleFieldChange(
                                  field.field_id,
                                  e.target.value
                                )
                              }
                              placeholder={`Enter ${field.field_name}`}
                              required={
                                field.is_required
                              }
                              rows={4}
                            />
                          ) : fieldType ===
                            "SELECT" ? (
                            <select
                              value={value}
                              onChange={(e) =>
                                handleFieldChange(
                                  field.field_id,
                                  e.target.value
                                )
                              }
                              required={
                                field.is_required
                              }
                            >
                              <option value="">
                                Select{" "}
                                {field.field_name}
                              </option>

                              {options.map(
                                (
                                  option,
                                  index
                                ) => (
                                  <option
                                    key={index}
                                    value={option}
                                  >
                                    {option}
                                  </option>
                                )
                              )}
                            </select>
                          ) : (
                            <input
                              type={
                                fieldType ===
                                  "NUMBER"
                                  ? "number"
                                  : fieldType ===
                                    "EMAIL"
                                    ? "email"
                                    : fieldType ===
                                      "PHONE"
                                      ? "tel"
                                      : fieldType ===
                                        "DATE"
                                        ? "date"
                                        : "text"
                              }
                              value={value}
                              onChange={(e) =>
                                handleFieldChange(
                                  field.field_id,
                                  e.target.value
                                )
                              }
                              placeholder={`Enter ${field.field_name}`}
                              required={
                                field.is_required
                              }
                            />
                          )}
                        </div>
                      );
                    })}
                </div>
              ) : (
                <div className="no-custom-fields">
                  <p>
                    No additional information is
                    required.
                  </p>
                </div>
              )}

              {/* Submit */}
              <div className="registration-submit-area">

                <div className="registration-price">

                  <span>
                    {isRSVPEvent()
                      ? "Registration"
                      : "Registration Fee"}
                  </span>

                  <strong>
                    {isRSVPEvent()
                      ? "Free"
                      : event.is_paid
                        ? formatPrice()
                        : "Free"}
                  </strong>
                </div>

                <button
                  type="submit"
                  className="register-submit-button"
                  disabled={submitting}
                >
                  {submitting
                    ? "Processing..."
                    : isRSVPEvent()
                      ? "Confirm RSVP"
                      : event.is_paid
                        ? "Register & Continue"
                        : "Complete Registration"}
                </button>
              </div>
            </form>
          </div>

          {/* RIGHT SIDEBAR */}
          <aside className="registration-sidebar">

            <div className="sidebar-card">

              <h3>Registration Summary</h3>

              <div className="summary-row">
                <span>Event</span>

                <strong>
                  {event.title}
                </strong>
              </div>

              <div className="summary-row">
                <span>Type</span>

                <strong>
                  {formatEventType(
                    event.event_type
                  )}
                </strong>
              </div>

              <div className="summary-row">
                <span>Capacity</span>

                <strong>
                  {event.capacity}
                </strong>
              </div>

              <div className="summary-divider"></div>

              <div className="summary-total">
                <span>Total</span>

                <strong>
                  {event.is_paid
                    ? formatPrice()
                    : "FREE"}
                </strong>
              </div>

              {event.is_paid && (
                <div className="payment-note">
                  <span>🔒</span>

                  <p>
                    Payment will be processed
                    securely after registration.
                  </p>
                </div>
              )}
            </div>

            <div className="sidebar-card help-card">

              <h3>Need Help?</h3>

              <p>
                Please make sure all required
                information is correct before
                submitting your registration.
              </p>
            </div>
          </aside>
        </div>

        {/* Map Modal */}
        {mapOpen &&
          event.latitude &&
          event.longitude && (
            <div
              className="map-modal-overlay"
              onClick={() =>
                setMapOpen(false)
              }
            >
              <div
                className="map-modal"
                onClick={(e) =>
                  e.stopPropagation()
                }
              >

                <div className="map-modal-header">

                  <div>
                    <h2>
                      {event.venue_name ||
                        "Event Location"}
                    </h2>

                    <p>
                      {event.address}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="map-close-button"
                    onClick={() =>
                      setMapOpen(false)
                    }
                  >
                    ×
                  </button>
                </div>

                <div className="map-container">

                  <iframe
                    title="Event Location"
                    src={getMapEmbedUrl()}
                    width="100%"
                    height="450"
                    style={{
                      border: 0,
                    }}
                    loading="lazy"
                  ></iframe>
                </div>
              </div>
            </div>
          )}
      </div>
    </MainLayout>
  );
};

export default EventRegistration;