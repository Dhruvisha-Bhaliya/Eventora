import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import {
  CreditCard,
  CheckCircle2,
  ShieldCheck,
  ArrowLeft,
  LoaderCircle,
  AlertCircle,
  Ticket,
  CalendarDays,
  Clock3,
  MapPin,
  ExternalLink,
  Eye,
  X
} from "lucide-react";
import MainLayout from "../../layouts/user/MainLayout";

import {
  initiatePayment,
  completeMockPayment,
  createTicket,
  cancelRegistration,
  getMyProfile,
  getMyRegistrations,
  getEventRegistrationFields
} from "../../services/api";
import "../../styles/user/PaymentCheckout.css";

const PaymentCheckout = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const registrationId = searchParams.get("registration_id");

  const [step, setStep] = useState(1); // 1: Review, 2: Method, 3: Form, 5: Processing, 6: Success
  const [paymentMethod, setPaymentMethod] = useState("");
  const [paymentId, setPaymentId] = useState(null);
  const [paymentDetails, setPaymentDetails] = useState(null);
  const [ticketData, setTicketData] = useState(null);
  const [profile, setProfile] = useState(null);
  const [registration, setRegistration] = useState(null);
  const [eventDetails, setEventDetails] = useState(null);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [currentTime, setCurrentTime] = useState(Date.now());

  // Form inputs
  const [upiId, setUpiId] = useState("");
  const [cardDetails, setCardDetails] = useState({
    number: "",
    name: "",
    expiry: "",
    cvv: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!registrationId) {
      navigate("/events");
      return;
    }
    loadCheckoutData();
  }, [registrationId, navigate]);

  useEffect(() => {
    const timer = setInterval(() => {
        setCurrentTime(Date.now());
    }, 10000);

    return () => clearInterval(timer);
  }, []);

  const loadCheckoutData = async () => {
    try {
      setLoading(true);
      const user = await getMyProfile();
      setProfile(user);

      const regs = await getMyRegistrations();
      const foundReg = Array.isArray(regs)
        ? regs.find((r) => String(r.registration_id) === String(registrationId))
        : null;

      if (foundReg) {
        setRegistration(foundReg);
        if (foundReg.event_id) {
          try {
            const eventData = await getEventRegistrationFields(foundReg.event_id);
            setEventDetails(eventData);
          } catch (evErr) {
            console.warn("Could not load event details:", evErr);
          }
        }
      }
    } catch (e) {
      console.error("Failed to load checkout data", e);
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

  const formatMoney = (amount, currency = "INR") => {
    return `${currency === "INR" ? "₹" : currency} ${Number(
      amount || 0
    ).toLocaleString("en-IN", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`;
  };

  const formatEventType = (type) =>
    !type
      ? "Event"
      : String(type)
          .toLowerCase()
          .replace(/\b\w/g, (c) => c.toUpperCase());

    const handleInitiate = () => {
    console.log("Proceed to Payment clicked");

    setError("");
    setPaymentMethod("");
    setStep(2);
    };

  const handleProcessPayment = async () => {
    setError("");

    // Validate UPI
    if (paymentMethod === "UPI" && !upiId.trim()) {
        setError("Please enter your UPI ID.");
        return;
    }

    if (paymentMethod === "UPI" && !upiId.includes("@")) {
        setError("Please enter a valid UPI ID (e.g. name@bank).");
        return;
    }

    // Validate Card
    if (paymentMethod === "CARD") {
    // Card number validation
    const cardNumber = cardDetails.number.replace(/\s/g, "");

    if (!/^\d{16}$/.test(cardNumber)) {
        setError("Please enter a valid 16-digit card number.");
        return;
    }

    // Luhn algorithm validation
    let sum = 0;
    let doubleDigit = false;

    for (let i = cardNumber.length - 1; i >= 0; i--) {
        let digit = parseInt(cardNumber[i], 10);

        if (doubleDigit) {
        digit *= 2;

        if (digit > 9) {
            digit -= 9;
        }
        }

        sum += digit;
        doubleDigit = !doubleDigit;
    }

    if (sum % 10 !== 0) {
        setError("Please enter a valid card number.");
        return;
    }

    // Cardholder name validation
    if (!cardDetails.name.trim()) {
        setError("Please enter the cardholder name.");
        return;
    }

    // Expiry validation
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardDetails.expiry)) {
        setError("Please enter expiry in MM/YY format.");
        return;
    }

    const [month, year] = cardDetails.expiry.split("/");
    const expiryMonth = Number(month);
    const expiryYear = 2000 + Number(year);

    const today = new Date();
    const currentMonth = today.getMonth() + 1;
    const currentYear = today.getFullYear();

    if (
        expiryYear < currentYear ||
        (expiryYear === currentYear && expiryMonth < currentMonth)
    ) {
        setError("Your card has expired. Please use another card.");
        return;
    }

    // CVV validation
    if (!/^\d{3,4}$/.test(cardDetails.cvv)) {
        setError("CVV must contain 3 or 4 digits.");
        return;
    }
    }

    try {
        setLoading(true);

        // Initiate payment AFTER entering payment details
        const res = await initiatePayment(
        Number(registrationId),
        paymentMethod,
        paymentMethod === "UPI" ? upiId.trim() : null
        );

        setPaymentId(res.payment_id);
        setPaymentDetails(res);
        setStep(5);

        // Complete mock payment
        const paymentRes = await completeMockPayment(
        res.payment_id,
        "SUCCESS"
        );

        let tData = paymentRes?.ticket;

        if (!tData) {
        const ticketRes = await createTicket(Number(registrationId));
        tData = ticketRes?.ticket || ticketRes;
        }

        setTicketData(tData);
        setStep(6);

    } catch (err) {
        setError(err?.message || "Payment failed. Please try again.");
        setStep(3);
    } finally {
        setLoading(false);
    }
    };

  const eventTitle =
    eventDetails?.event?.title ||
    registration?.event_title ||
    registration?.title ||
    "Event Registration";

  const eventStart =
    eventDetails?.event?.start_datetime || registration?.start_datetime;

    // Check whether registration or payment is closed
  const registrationDeadline =
  eventDetails?.event?.registration_deadline;

    const eventEndDate =
    eventDetails?.event?.end_datetime;

    const registrationClosed =
    (registrationDeadline &&
        currentTime >= new Date(registrationDeadline).getTime()) ||
    (eventEndDate &&
        currentTime >= new Date(eventEndDate).getTime());
        
  const venueName =
    eventDetails?.event?.venue_name ||
    registration?.venue_name ||
    "Main Arena";

  const totalAmount = registration?.total_amount ?? 699.0;
  const currency = registration?.currency || "INR";
  const selectedSessions = registration?.sessions?.sessions || [];
  const eventBaseAmount = registration?.sessions?.base_event_amount;

  return (
    <MainLayout>
      <div className="ev-checkout-page">
        <div className="ev-checkout-container">
          
          {registrationClosed && step !== 6 ? (

            <div className="ev-checkout-card ev-center-screen">

                <AlertCircle
                size={55}
                color="#dc3545"
                />

                <h2>Registration Closed</h2>

                <p>
                The registration deadline has passed or this event has ended.
                </p>

                <p>
                You can no longer make a payment for this event.
                </p>

                <button
                className="ev-primary-btn"
                onClick={() => navigate("/my-registration")}
                >
                Back to My Registrations
                </button>

            </div>

            ) : (

            <>
                {step === 1 && (
                    <div className="ev-checkout-card">
                    <button className="ev-back-btn" onClick={() => navigate(-1)}>
                        <ArrowLeft size={16} /> Back to Event
                    </button>
                    <h2>Order Summary</h2>
                    <p className="ev-subtitle">Review your booking details before proceeding.</p>
                    
                    <div className="ev-summary-box">
                        <div className="ev-summary-event">
                        <h3>{eventTitle}</h3>
                        <p><CalendarDays size={14} /> {formatDate(eventStart)} • {formatTime(eventStart)}</p>
                        <p><MapPin size={14} /> {venueName}</p>
                        </div>

                        <div className="ev-attendee-info">
                        <h4>Registration Details</h4>
                        <p><strong>Attendee:</strong> {profile?.full_name || "Loading..."}</p>
                        <p><strong>Email:</strong> {profile?.email || "—"}</p>
                        </div>

                        <div className="ev-price-breakdown">
                        {eventBaseAmount !== undefined ? (
                            <>
                            {Number(eventBaseAmount) > 0 && (
                                <div className="ev-price-row">
                                <span>Event admission</span>
                                <span>{formatMoney(eventBaseAmount, currency)}</span>
                                </div>
                            )}
                            {selectedSessions.map((session) => (
                                <div className="ev-price-row" key={session.session_id}>
                                <span>{session.session_name}</span>
                                <span>{formatMoney(session.price, currency)}</span>
                                </div>
                            ))}
                            </>
                        ) : (
                            <div className="ev-price-row">
                            <span>General Admission × 1</span>
                            <span>{formatMoney(totalAmount, currency)}</span>
                            </div>
                        )}
                        <div className="ev-price-row">
                            <span>Platform Fee</span>
                            <span>{formatMoney(0, currency)}</span>
                        </div>
                        <div className="ev-price-row ev-total-row">
                            <span>Total Amount</span>
                            <span className="ev-highlight-price">{formatMoney(totalAmount, currency)}</span>
                        </div>
                        </div>

                        <div className="ev-secure-badge">
                        <ShieldCheck size={18} />
                        <div>
                            <strong>Secure Checkout</strong>
                            <p>Encrypted transactions. Your card details are never stored.</p>
                        </div>
                        </div>
                    </div>

                    {error && (
                            <p className="ev-error-msg">
                                <AlertCircle size={14} /> {error}
                            </p>
                            )}

                            {registrationClosed && (
                            <p className="ev-error-msg">
                                <AlertCircle size={14} />
                                Registration deadline has passed or the event has ended.
                                Payment is closed.
                            </p>
                        )}

                        <button
                        className="ev-primary-btn"
                        onClick={handleInitiate}
                        disabled={loading || registrationClosed}
                        >
                            {registrationClosed
                                ? "Registration Closed"
                                : loading
                                ? <LoaderCircle className="ev-spin" size={18} />
                                : "Proceed to Payment"}
                        </button>
                    </div>
                )}

                {/* STEP 2: CHOOSE PAYMENT METHOD */}
                {step === 2 && (
                    <div className="ev-checkout-card">
                    <button className="ev-back-btn" onClick={() => setStep(1)}>
                        <ArrowLeft size={16} /> Back
                    </button>
                    <h2>Payment Method</h2>
                    <p className="ev-subtitle">Select your preferred payment gateway option.</p>

                    <div className="ev-method-options">
                        <label className={`ev-method-tile ${paymentMethod === "UPI" ? "active" : ""}`}>
                        <input
                            type="radio"
                            name="paymentMethod"
                            value="UPI"
                            checked={paymentMethod === "UPI"}
                            onChange={() => setPaymentMethod("UPI")}
                        />
                        <div className="ev-method-content">
                            <span className="ev-method-title">UPI / QR Transfer</span>
                            <p>Google Pay, PhonePe, Paytm, BHIM</p>
                        </div>
                        <span className="ev-badge-upi">UPI</span>
                        </label>

                        <label className={`ev-method-tile ${paymentMethod === "CARD" ? "active" : ""}`}>
                        <input
                            type="radio"
                            name="paymentMethod"
                            value="CARD"
                            checked={paymentMethod === "CARD"}
                            onChange={() => setPaymentMethod("CARD")}
                        />
                        <div className="ev-method-content">
                            <span className="ev-method-title">Credit / Debit Card</span>
                            <p>Visa, Mastercard, RuPay & international cards</p>
                        </div>
                        <span className="ev-badge-card">CARD</span>
                        </label>
                    </div>

                    <div className="ev-total-footer">
                        <span>Amount Payable</span>
                        <strong>{formatMoney(totalAmount, currency)}</strong>
                    </div>

                        {error && (
                        <p className="ev-error-msg">
                            <AlertCircle size={14} /> {error}
                        </p>
                        )}
                    <button
                        className="ev-primary-btn"
                        onClick={() => {
                            if (!paymentMethod) {
                            setError("Please select a payment method.");
                            return;
                            }

                            setError("");
                            setStep(3);
                        }}
                        disabled={!paymentMethod}
                        >
                        Continue to Payment
                        </button>
                    </div>
                )}

                {/* STEP 3: PAYMENT INPUT FORMS */}
                {step === 3 && (
                    <div className="ev-checkout-card">
                    <button className="ev-back-btn" onClick={() => setStep(2)}>
                        <ArrowLeft size={16} /> Back
                    </button>

                    {paymentMethod === "UPI" ? (
                        <>
                        <h2>UPI Verification</h2>
                        <p className="ev-subtitle">Provide your virtual payment address (VPA).</p>
                        
                        <div className="ev-form-group">
                            <label>UPI ID</label>
                            <input
                            type="text"
                            placeholder="username@okhdfcbank"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            />
                            <small>Ensure your banking app notification is enabled.</small>
                        </div>
                        </>
                    ) : (
                        <>
                        <h2>Card Details</h2>
                        <p className="ev-subtitle">Enter your credit or debit card info.</p>

                        <div className="ev-form-group">
                            <label>Cardholder Name</label>
                            <input
                                type="text"
                                placeholder="Enter cardholder name"
                                value={cardDetails.name}
                                onChange={(e) =>
                                setCardDetails({
                                    ...cardDetails,
                                    name: e.target.value
                                })
                                }
                            />
                        </div>

                        <div className="ev-form-group">
                            <label>Card Number</label>
                            <input
                            type="text"
                            placeholder="4111 2222 3333 4444"
                            value={cardDetails.number}
                            onChange={(e) => setCardDetails({...cardDetails, number: e.target.value})}
                            />
                        </div>

                        <div className="ev-form-row">
                            <div className="ev-form-group">
                            <label>Expiry (MM/YY)</label>
                            <input
                                type="text"
                                placeholder="12/28"
                                value={cardDetails.expiry}
                                onChange={(e) => setCardDetails({...cardDetails, expiry: e.target.value})}
                            />
                            </div>
                            <div className="ev-form-group">
                            <label>CVV Code</label>
                            <input
                                type="password"
                                maxLength={4}
                                placeholder="123"
                                value={cardDetails.cvv}
                                onChange={(e) => setCardDetails({...cardDetails, cvv: e.target.value})}
                            />
                            </div>
                        </div>
                        </>
                    )}

                    {error && <p className="ev-error-msg"><AlertCircle size={14} /> {error}</p>}

                    <div className="ev-total-footer">
                        <span>Total Charge</span>
                        <strong>{formatMoney(totalAmount, currency)}</strong>
                    </div>

                    <button className="ev-primary-btn" onClick={handleProcessPayment}>
                        Pay {formatMoney(totalAmount, currency)} Securely
                    </button>
                    </div>
                )}

                {/* STEP 5: PROCESSING SCREEN */}
                {step === 5 && (
                    <div className="ev-checkout-card ev-center-screen">
                    <LoaderCircle className="ev-spin ev-large-spinner" size={60} />
                    <h2>Processing Payment</h2>
                    <p>Authenticating transaction & generating your secure entry ticket...</p>
                    <div className="ev-stepper-dots">
                        <span className="active">Authorized</span> → <span className="active">Secured</span> → <span className="active">Ticket Issued</span>
                    </div>
                    </div>
                )}

                {/* STEP 6: PAYMENT SUCCESS & TICKET SUMMARY */}
                {step === 6 && (
                    <div className="ev-checkout-card ev-success-screen">
                    <div className="ev-success-icon-badge">
                        <CheckCircle2 size={36} />
                    </div>
                    <h2>Payment Successful!</h2>
                    <p className="ev-subtitle">Your seat is locked in and your digital ticket is ready.</p>

                    <div className="ev-receipt-summary">
                        <div className="ev-receipt-row">
                        <span>Reference ID</span>
                        <strong>{paymentDetails?.payment_reference || "EVP-REF9841X"}</strong>
                        </div>
                        <div className="ev-receipt-row">
                        <span>Method Used</span>
                        <strong>{paymentMethod}</strong>
                        </div>
                        <div className="ev-receipt-row">
                        <span>Amount Paid</span>
                        <strong>{formatMoney(totalAmount, currency)}</strong>
                        </div>
                        <div className="ev-receipt-row">
                        <span>Status</span>
                        <span className="ev-badge-success">CONFIRMED</span>
                        </div>
                    </div>

                    {ticketData && (
                        <div className="ev-ticket-preview-box">
                        <div className="ev-ticket-preview-header">
                            <Ticket size={16} />
                            <span>{ticketData.ticket_number}</span>
                        </div>
                        <div className="ev-qr-wrapper">
                            <QRCodeCanvas
                            value={`EVENTORA:TICKET:${ticketData.qr_token}`}
                            size={140}
                            level="M"
                            includeMargin={false}
                            />
                        </div>
                        <p className="ev-qr-hint">Scan at event gates</p>
                        </div>
                    )}

                    <div className="ev-success-actions">
                        <button className="ev-secondary-btn" onClick={() => setShowTicketModal(true)}>
                        <Eye size={16} /> Show Full Ticket
                        </button>
                        <button className="ev-primary-btn" onClick={() => navigate("/my-registration")}>
                        View My Registrations
                        </button>
                    </div>
                    </div>
                )}

            </>

            )}
          
        </div>
      </div>

      {/* ================= OFFICIAL TICKET PASS MODAL ================= */}
      {showTicketModal && ticketData && (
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
                          registration?.event_type
                      )}
                    </span>
                  </div>

                  <h1 className="tkt-event-title">{eventTitle}</h1>
                  <p className="tkt-event-desc">
                    {eventDetails?.event?.description || ticketData.description
                      ? (
                          eventDetails?.event?.description || ticketData.description
                        ).substring(0, 90) + "..."
                      : "Join us for an immersive experience with industry leaders and experts."}
                  </p>

                  <div className="tkt-info-grid">
                    <div className="tkt-info-block">
                      <CalendarDays className="tkt-info-icon" size={18} />
                      <div className="tkt-info-text">
                        <span>Date</span>
                        <strong>{formatDate(eventStart)}</strong>
                      </div>
                    </div>

                    <div className="tkt-info-block">
                      <Clock3 className="tkt-info-icon" size={18} />
                      <div className="tkt-info-text">
                        <span>Time</span>
                        <strong>{formatTime(eventStart) || "10:00 AM"}</strong>
                      </div>
                    </div>

                    <div className="tkt-info-block">
                      <MapPin className="tkt-info-icon" size={18} />
                      <div className="tkt-info-text">
                        <span>Venue</span>
                        <strong>{venueName}</strong>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Single Clean Details Strip */}
                <div>
                  <div className="tkt-bottom-strip">
                    <div className="tkt-holder-item">
                      <span>Ticket Holder</span>
                      <strong>{profile?.full_name || "Attendee"}</strong>
                    </div>
                    <div className="tkt-holder-item">
                      <span>Ticket Type</span>
                      <strong>
                        {eventDetails?.event?.is_paid || totalAmount > 0
                          ? "General Admission"
                          : "Free Pass"}
                      </strong>
                    </div>
                    <div className="tkt-holder-item">
                      <span>Ticket No.</span>
                      <strong style={{ fontFamily: "monospace" }}>
                        {ticketData.ticket_number}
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
                    value={`EVENTORA:TICKET:${ticketData.qr_token}`}
                    size={125}
                    level="H"
                    includeMargin={false}
                  />
                </div>
                <div className="tkt-qr-label">Scan for Entry</div>
                <small
                  style={{
                    color: "#64748b",
                    fontSize: "0.7rem",
                    marginTop: "4px",
                  }}
                >
                  Present at Gate
                </small>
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
    </MainLayout>
  );
};

export default PaymentCheckout;