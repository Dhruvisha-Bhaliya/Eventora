import React from "react";
import { useNavigate } from "react-router-dom";
import {
  QrCode,
  Users,
  UserCheck,
  UserX,
  RefreshCw,
  ClipboardCheck,
} from "lucide-react";

import "../../styles/admin/Attendance.css";

const Attendance = () => {
  const navigate = useNavigate();

  /*
   * Attendance data will be connected to the backend
   * attendance-list API later.
   *
   * Currently your backend supports:
   *
   * POST /attendance/check-in
   *
   * for QR check-in.
   */

  const handleScanQR = () => {
    navigate("/admin/attendance/scanner");
  };

  const handleRefresh = () => {
    /*
     * Later:
     * call attendance API here
     *
     * Example:
     * const data = await getEventAttendance(eventId);
     */
    window.location.reload();
  };

  return (
    <div className="attendance-page">

      {/* =========================================
          PAGE HEADER
      ========================================= */}

      <div className="attendance-page-header">

        <div className="attendance-title-section">

          <div className="attendance-title-icon">
            <ClipboardCheck size={28} />
          </div>

          <div>
            <h1>Attendance</h1>

            <p>
              Manage attendee check-in and event attendance.
            </p>
          </div>

        </div>

        <div className="attendance-header-actions">

          <button
            type="button"
            className="attendance-refresh-btn"
            onClick={handleRefresh}
            title="Refresh attendance"
          >
            <RefreshCw size={18} />
            Refresh
          </button>

          <button
            type="button"
            className="scan-attendance-btn"
            onClick={handleScanQR}
          >
            <QrCode size={19} />
            Scan QR
          </button>

        </div>

      </div>


      {/* =========================================
          SUMMARY CARDS
      ========================================= */}

      <div className="attendance-summary-grid">

        {/* Total Registered */}

        <div className="attendance-summary-card">

          <div className="attendance-summary-icon total-icon">
            <Users size={22} />
          </div>

          <div className="attendance-summary-content">

            <span className="attendance-summary-label">
              Total Registered
            </span>

            <h2>--</h2>

            <p>
              Registered attendees
            </p>

          </div>

        </div>


        {/* Checked In */}

        <div className="attendance-summary-card">

          <div className="attendance-summary-icon checked-icon">
            <UserCheck size={22} />
          </div>

          <div className="attendance-summary-content">

            <span className="attendance-summary-label">
              Checked In
            </span>

            <h2>--</h2>

            <p>
              Attendees checked in
            </p>

          </div>

        </div>


        {/* Not Checked In */}

        <div className="attendance-summary-card">

          <div className="attendance-summary-icon pending-icon">
            <UserX size={22} />
          </div>

          <div className="attendance-summary-content">

            <span className="attendance-summary-label">
              Not Checked In
            </span>

            <h2>--</h2>

            <p>
              Awaiting check-in
            </p>

          </div>

        </div>


        {/* Attendance Rate */}

        <div className="attendance-summary-card">

          <div className="attendance-summary-icon rate-icon">
            <ClipboardCheck size={22} />
          </div>

          <div className="attendance-summary-content">

            <span className="attendance-summary-label">
              Attendance Rate
            </span>

            <h2>--</h2>

            <p>
              Overall attendance
            </p>

          </div>

        </div>

      </div>


      {/* =========================================
          MAIN ATTENDANCE SECTION
      ========================================= */}

      <div className="attendance-main-card">

        <div className="attendance-main-header">

          <div>
            <h2>Recent Check-ins</h2>

            <p>
              Attendees who have checked in to your events.
            </p>
          </div>

          <button
            type="button"
            className="attendance-scan-small-btn"
            onClick={handleScanQR}
          >
            <QrCode size={17} />
            Scan Attendee
          </button>

        </div>


        {/* =========================================
            EMPTY STATE
        ========================================= */}

        <div className="attendance-empty-state">

          <div className="attendance-empty-icon">
            <QrCode size={42} />
          </div>

          <h3>No attendance records to display</h3>

          <p>
            Start scanning attendee QR codes to record
            their attendance.
          </p>

          <button
            type="button"
            className="attendance-empty-btn"
            onClick={handleScanQR}
          >
            <QrCode size={18} />
            Start QR Scanner
          </button>

        </div>

      </div>


      {/* =========================================
          HOW IT WORKS
      ========================================= */}

      <div className="attendance-info-card">

        <div className="attendance-info-icon">
          <QrCode size={25} />
        </div>

        <div className="attendance-info-content">

          <h3>
            QR Attendance
          </h3>

          <p>
            Scan the QR code from an attendee's Eventora
            ticket to verify their registration and record
            their check-in.
          </p>

          <div className="attendance-steps">

            <div className="attendance-step">

              <span>1</span>

              <div>
                <strong>Open Scanner</strong>
                <p>
                  Click the Scan QR button.
                </p>
              </div>

            </div>


            <div className="attendance-step">

              <span>2</span>

              <div>
                <strong>Scan Ticket</strong>
                <p>
                  Ask the attendee to show their QR code.
                </p>
              </div>

            </div>


            <div className="attendance-step">

              <span>3</span>

              <div>
                <strong>Check-in</strong>
                <p>
                  Eventora verifies and records attendance.
                </p>
              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default Attendance;