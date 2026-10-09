import React, { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  QrCode,
  Camera,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { checkInAttendee } from "../../services/api";
import "../../styles/admin/AttendanceScanner.css";

const AttendanceScanner = () => {
  const navigate = useNavigate();

  const scannerRef = useRef(null);
  const isScanningRef = useRef(false);
  const processingScanRef = useRef(false);

  const [scannerReady, setScannerReady] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [attendanceData, setAttendanceData] = useState(null);

  const startScanner = async () => {
    setSuccess("");
    setError("");
    setAttendanceData(null);

    if (isScanningRef.current) {
      return;
    }

    try {
      const scanner = new Html5Qrcode("attendance-qr-reader");

      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: {
            width: 280,
            height: 280,
          },
          aspectRatio: 1,
        },
        async (decodedText) => {
          if (processingScanRef.current) {
            return;
          }

          processingScanRef.current = true;

          try {
            console.log("QR Code:", decodedText);

            let qrToken = decodedText;

            /*
             * Our attendee QR contains:
             *
             * EVENTORA:TICKET:<UUID>
             *
             * We only need the UUID.
             */
            if (decodedText.startsWith("EVENTORA:TICKET:")) {
              qrToken = decodedText.replace(
                "EVENTORA:TICKET:",
                ""
              );
            }

            if (!qrToken) {
              throw new Error("Invalid QR code.");
            }

            await scanner.stop();

            isScanningRef.current = false;

            const result = await checkInAttendee(qrToken);

            setAttendanceData(result);

            setSuccess(
              result.message || "Attendee checked in successfully."
            );
          } catch (err) {
            console.error("QR check-in error:", err);

            setError(
              err.message || "Failed to check in attendee."
            );

            try {
              if (scannerRef.current) {
                await scannerRef.current.stop();
              }
            } catch (stopError) {
              console.log("Scanner already stopped.");
            }

            isScanningRef.current = false;
          } finally {
            processingScanRef.current = false;
          }
        },
        () => {
          // Ignore continuous QR scanning errors.
        }
      );

      isScanningRef.current = true;
      setScannerReady(true);
    } catch (err) {
      console.error("Scanner start error:", err);

      setError(
        "Unable to start camera. Please allow camera permission."
      );

      isScanningRef.current = false;
    }
  };

  const stopScanner = async () => {
    try {
      if (scannerRef.current && isScanningRef.current) {
        await scannerRef.current.stop();
      }
    } catch (err) {
      console.log("Scanner stop error:", err);
    }

    isScanningRef.current = false;
    scannerRef.current = null;
    setScannerReady(false);
  };

  const scanAgain = async () => {
    setSuccess("");
    setError("");
    setAttendanceData(null);

    await stopScanner();

    setTimeout(() => {
      startScanner();
    }, 300);
  };

  useEffect(() => {
    startScanner();

    return () => {
      if (scannerRef.current && isScanningRef.current) {
        scannerRef.current
          .stop()
          .catch(() => {});
      }

      isScanningRef.current = false;
      scannerRef.current = null;
    };
  }, []);

  return (
    <div className="attendance-scanner-page">

      {/* Header */}
      <div className="attendance-scanner-header">

        <button
          className="attendance-back-btn"
          onClick={() => {
            stopScanner();
            navigate("/admin/attendance");
          }}
        >
          <ArrowLeft size={20} />
          Back
        </button>

        <div className="attendance-header-title">
          <div className="attendance-header-icon">
            <QrCode size={28} />
          </div>

          <div>
            <h1>QR Attendance Scanner</h1>
            <p>
              Scan attendee tickets to mark attendance
            </p>
          </div>
        </div>

      </div>

      {/* Main Content */}
      <div className="attendance-scanner-content">

        {/* Scanner Card */}
        <div className="scanner-card">

          <div className="scanner-card-header">
            <div>
              <h2>Scan Attendee QR Code</h2>
              <p>
                Ask the attendee to show their Eventora ticket QR code.
              </p>
            </div>

            <Camera size={24} />
          </div>

          {/* Scanner */}
          <div className="scanner-wrapper">

            <div
              id="attendance-qr-reader"
              className="attendance-qr-reader"
            ></div>

            {!scannerReady && !success && !error && (
              <div className="scanner-loading">
                <RefreshCw
                  size={28}
                  className="scanner-loading-icon"
                />

                <p>Starting camera...</p>
              </div>
            )}

          </div>

          {/* Scanner Instructions */}
          {!success && !error && (
            <div className="scanner-instructions">

              <div className="instruction-item">
                <span>1</span>
                <p>Allow camera permission</p>
              </div>

              <div className="instruction-item">
                <span>2</span>
                <p>Ask attendee to open their ticket</p>
              </div>

              <div className="instruction-item">
                <span>3</span>
                <p>Place QR code inside the scanner box</p>
              </div>

            </div>
          )}

          {/* Success */}
          {success && attendanceData && (
            <div className="attendance-success">

              <CheckCircle
                size={52}
                className="success-icon"
              />

              <h2>Check-in Successful!</h2>

              <p>{success}</p>

              <div className="attendance-result">

                <div className="result-row">
                  <span>Attendance ID</span>
                  <strong>
                    #{attendanceData.attendance_id}
                  </strong>
                </div>

                <div className="result-row">
                  <span>Event ID</span>
                  <strong>
                    #{attendanceData.event_id}
                  </strong>
                </div>

                <div className="result-row">
                  <span>Participant ID</span>
                  <strong>
                    #{attendanceData.participant_id}
                  </strong>
                </div>

                <div className="result-row">
                  <span>Ticket ID</span>
                  <strong>
                    #{attendanceData.ticket_id}
                  </strong>
                </div>

                <div className="result-row">
                  <span>Status</span>
                  <strong className="status-success">
                    {attendanceData.status}
                  </strong>
                </div>

                <div className="result-row">
                  <span>Checked In At</span>
                  <strong>
                    {new Date(
                      attendanceData.checked_in_at
                    ).toLocaleString()}
                  </strong>
                </div>

              </div>

              <button
                className="scan-again-btn"
                onClick={scanAgain}
              >
                <RefreshCw size={19} />
                Scan Another Attendee
              </button>

            </div>
          )}

          {/* Error */}
          {error && (
            <div className="attendance-error">

              <XCircle
                size={48}
                className="error-icon"
              />

              <h2>Check-in Failed</h2>

              <p>{error}</p>

              <button
                className="scan-again-btn"
                onClick={scanAgain}
              >
                <RefreshCw size={19} />
                Try Again
              </button>

            </div>
          )}

        </div>

        {/* Information Card */}
        <div className="scanner-info-card">

          <div className="info-icon">
            <QrCode size={25} />
          </div>

          <div>
            <h3>How QR Attendance Works</h3>

            <p>
              Each confirmed Eventora registration receives
              a unique ticket containing a QR code.
            </p>

            <p>
              When you scan the QR code, Eventora verifies
              the ticket and registration before recording
              the attendee's check-in.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
};

export default AttendanceScanner;