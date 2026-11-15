import { useCallback, useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  QrCode,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";

import {
  getMyAttendanceEvents,
  selfCheckInAttendee,
  selfCheckInWithTicket,
} from "../../services/api";
import "../../styles/admin/AttendanceScanner.css";

const QR_PREFIX = "EVENTORA:CHECKIN:";
const TICKET_PREFIX = "EVENTORA:TICKET:";

const AttendeeAttendanceScanner = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const eventId = searchParams.get("event_id");

  const scannerRef = useRef(null);
  const startScannerRef = useRef(null);
  const isScanningRef = useRef(false);
  const processingScanRef = useRef(false);
  const resumeTimerRef = useRef(null);

  const [event, setEvent] = useState(null);
  const [scannerReady, setScannerReady] = useState(false);
  const [loadingEvent, setLoadingEvent] = useState(true);
  const [checkedIn, setCheckedIn] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [detectedQrType, setDetectedQrType] = useState("");

  const stopScanner = useCallback(async () => {
    const scanner = scannerRef.current;
    scannerRef.current = null;
    setScannerReady(false);

    if (!scanner) {
      isScanningRef.current = false;
      return;
    }

    if (isScanningRef.current) {
      try {
        await scanner.stop();
      } catch (stopError) {
        console.warn("Could not stop the QR scanner cleanly.", stopError);
      }
    }
    isScanningRef.current = false;

    try {
      await scanner.clear();
    } catch (clearError) {
      console.warn("Could not clear the QR scanner.", clearError);
    }
  }, []);

  const startScanner = useCallback(async () => {
    if (!eventId || checkedIn || isScanningRef.current || processingScanRef.current) return;

    try {
      const scanner = new Html5Qrcode("attendee-checkin-qr-reader");
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: "environment" },
        {
          fps: 12,
          qrbox: (viewfinderWidth, viewfinderHeight) => {
            const size = Math.floor(Math.min(viewfinderWidth, viewfinderHeight) * 0.72);
            return { width: size, height: size };
          },
          aspectRatio: 1,
        },
        async (decodedText) => {
          if (processingScanRef.current) return;
          processingScanRef.current = true;
          setSuccess("");
          setError("");

          try {
            let checkIn;
            if (decodedText.startsWith(QR_PREFIX)) {
              setDetectedQrType("Eventora live event check-in QR");
              const code = decodedText.slice(QR_PREFIX.length);
              if (!code) throw new Error("The event check-in QR is invalid.");
              checkIn = () => selfCheckInAttendee(code, eventId);
            } else if (decodedText.startsWith(TICKET_PREFIX)) {
              setDetectedQrType("Your Eventora entry ticket QR");
              const ticketToken = decodedText.slice(TICKET_PREFIX.length);
              if (!ticketToken) throw new Error("The ticket QR is missing its pass code.");
              checkIn = () => selfCheckInWithTicket(ticketToken, eventId);
            } else {
              setDetectedQrType("Unrecognized QR code");
              throw new Error(
                "This QR is not an Eventora event check-in code or ticket pass. Scan the live event QR at the entrance, or the Eventora ticket QR shown in your registration."
              );
            }

            await stopScanner();
            const result = await checkIn();
            setSuccess(
              `${result.event_title || "Event"}: ${
                result.message || "You are checked in!"
              }`
            );
            setCheckedIn(true);
            if (navigator.vibrate) navigator.vibrate([80, 40, 100]);
          } catch (scanError) {
            console.error("Attendee self check-in failed:", scanError);
            setError(scanError.message || "Could not check in to this event.");
            resumeTimerRef.current = window.setTimeout(() => {
              startScannerRef.current?.();
            }, 3000);
          } finally {
            processingScanRef.current = false;
          }
        },
        () => {
          // Frame-by-frame decode misses are expected while the camera is running.
        }
      );

      isScanningRef.current = true;
      setScannerReady(true);
    } catch (scannerError) {
      console.error("Could not start the attendee QR scanner:", scannerError);
      scannerRef.current = null;
      isScanningRef.current = false;
      setError(
        window.isSecureContext
          ? "Unable to access the camera. Allow camera permission and try again."
          : "Mobile camera scanning requires the website to use HTTPS."
      );
    }
  }, [checkedIn, eventId, stopScanner]);

  useEffect(() => {
    startScannerRef.current = startScanner;
  }, [startScanner]);

  useEffect(() => {
    let active = true;

    const loadEvent = async () => {
      if (!eventId) {
        setError("Open the scanner from a confirmed event in My Registrations.");
        setLoadingEvent(false);
        return;
      }

      try {
        const events = await getMyAttendanceEvents();
        if (!active) return;
        const registeredEvent = events.find(
          (item) => String(item.event_id) === eventId
        );

        if (!registeredEvent) {
          setError("You need a confirmed registration for this event to check in.");
          return;
        }
        setEvent(registeredEvent);

        if (!registeredEvent.attendance_enabled) {
          setError("Attendance has not been enabled for this event.");
          return;
        }
        if (registeredEvent.checked_in) {
          setCheckedIn(true);
          setSuccess("You are already checked in to this event.");
          return;
        }

        if (!registeredEvent.check_in_open) {
          setError(
            `Check-in is closed. It was scheduled to close at ${new Date(
              registeredEvent.attendance_closes_at
            ).toLocaleString()}.`
          );
          return;
        }

        await startScanner();
      } catch (loadError) {
        if (active) setError(loadError.message);
      } finally {
        if (active) setLoadingEvent(false);
      }
    };

    loadEvent();
    return () => {
      active = false;
      window.clearTimeout(resumeTimerRef.current);
      stopScanner();
    };
  }, [eventId, startScanner, stopScanner]);

  const handleBack = async () => {
    window.clearTimeout(resumeTimerRef.current);
    await stopScanner();
    navigate("/my-registration");
  };

  return (
    <div className="attendance-scanner-page">
      <header className="phone-scanner-header">
        <button type="button" className="scanner-back-button" onClick={handleBack}>
          <ArrowLeft size={19} />
          My Registrations
        </button>
        <div className="phone-scanner-title">
          <div className="phone-scanner-title-icon"><QrCode size={23} /></div>
          <div>
            <span>ATTENDEE SELF CHECK-IN</span>
            <h1>{event?.title || "Event check-in"}</h1>
          </div>
          <span className={`scanner-status-dot ${scannerReady ? "is-ready" : ""}`} />
        </div>
      </header>

      <main className="phone-scanner-content">
        <section className="phone-scanner-card">
          <div className="phone-scanner-card-heading">
            <div>
              <h2>{checkedIn ? "You’re checked in" : "Scan the event QR"}</h2>
              <p>
                {checkedIn
                  ? "Your arrival has been recorded for this event."
                  : "Scan the current QR code shown at the event entrance."}
              </p>
            </div>
            <Camera size={22} />
          </div>

          <div className="phone-camera-frame">
            <div id="attendee-checkin-qr-reader" className="attendance-qr-reader" />
            {!scannerReady && !checkedIn && (
              <div className="phone-camera-placeholder">
                {loadingEvent ? (
                  <>
                    <RefreshCw size={28} className="is-spinning" />
                    <span>Checking your registration...</span>
                  </>
                ) : (
                  <>
                    <QrCode size={32} />
                    <span>{error ? "Scanner paused" : "Starting phone camera..."}</span>
                  </>
                )}
              </div>
            )}
            {checkedIn && (
              <div className="phone-camera-placeholder is-checked-in">
                <CheckCircle2 size={54} />
                <strong>Check-in complete</strong>
                <span>{event?.title}</span>
              </div>
            )}
          </div>

          {error && !checkedIn && (
            <div className="phone-scan-message is-error">
              <XCircle size={19} />
              <span>
                {detectedQrType && (
                  <strong className="detected-qr-type">
                    QR detected: {detectedQrType}.{" "}
                  </strong>
                )}
                {error}
              </span>
            </div>
          )}
          {success && (
            <div className="phone-scan-message is-success">
              <CheckCircle2 size={20} />
              <span>
                {detectedQrType && (
                  <strong className="detected-qr-type">
                    Checked in using: {detectedQrType}.{" "}
                  </strong>
                )}
                {success}
              </span>
            </div>
          )}

          <div className="phone-scanner-hint">
            <span className="scanner-hint-mark"><ShieldCheck size={18} /></span>
            <span>
              Scan either the live event QR at the entrance or your own Eventora ticket QR from this registration. Your sign-in and confirmed registration are verified.
            </span>
          </div>

          <button
            type="button"
            className="phone-scanner-retry"
            onClick={() => {
              setError("");
              setDetectedQrType("");
              window.clearTimeout(resumeTimerRef.current);
              startScanner();
            }}
            disabled={
              scannerReady ||
              loadingEvent ||
              checkedIn ||
              !event?.attendance_enabled ||
              !event?.check_in_open
            }
          >
            <RefreshCw size={17} />
            {checkedIn
              ? "Attendance recorded"
              : scannerReady
                ? "Camera is ready"
                : event?.check_in_open === false
                  ? "Check-in closed"
                : "Start camera"}
          </button>
        </section>
      </main>
    </div>
  );
};

export default AttendeeAttendanceScanner;
