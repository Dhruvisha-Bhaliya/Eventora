
import React, { useEffect, useState } from "react";
import {
  RefreshCw,
  MessageSquare,
  CalendarDays,
  Star
} from "lucide-react";

import { getAdminFeedback } from "../../services/api";
import "../../styles/admin/Feedback.css";

const AdminFeedback = () => {
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  // Fetch feedback
  const fetchFeedback = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminFeedback();
      setFeedbackList(data);
    } catch (err) {
      setError(err.message || "Failed to load feedback.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, []);

  // Check feedback date
  const filterByDate = (feedback) => {
    if (activeFilter === "All") return true;

    if (!feedback.created_at) return false;

    const feedbackDate = new Date(feedback.created_at);
    const now = new Date();

    if (isNaN(feedbackDate.getTime())) return false;

    const difference = now - feedbackDate;
    const hours = difference / (1000 * 60 * 60);
    const days = difference / (1000 * 60 * 60 * 24);

    if (activeFilter === "New") {
      return hours >= 0 && hours <= 24;
    }

    if (activeFilter === "Week") {
      return days >= 0 && days <= 7;
    }

    if (activeFilter === "Monthly") {
      return (
        feedbackDate.getMonth() === now.getMonth() &&
        feedbackDate.getFullYear() === now.getFullYear()
      );
    }

    return true;
  };

  // Search and date filter
  const filteredFeedback = feedbackList.filter((feedback) => {
    const matchesSearch =
      `${feedback.event_title || ""}
       ${feedback.participant_name || ""}
       ${feedback.participant_email || ""}
       ${feedback.review || ""}`
        .toLowerCase()
        .includes(search.toLowerCase());

    return matchesSearch && filterByDate(feedback);
  });

  // Summary counts
  const newFeedback = feedbackList.filter((feedback) => {
    if (!feedback.created_at) return false;

    const hours =
      (new Date() - new Date(feedback.created_at)) /
      (1000 * 60 * 60);

    return hours >= 0 && hours <= 24;
  }).length;

  const weeklyFeedback = feedbackList.filter((feedback) => {
    if (!feedback.created_at) return false;

    const days =
      (new Date() - new Date(feedback.created_at)) /
      (1000 * 60 * 60 * 24);

    return days >= 0 && days <= 7;
  }).length;

  // Average rating
  const averageRating =
    feedbackList.length > 0
      ? (
          feedbackList.reduce(
            (total, feedback) => total + Number(feedback.rating || 0),
            0
          ) / feedbackList.length
        ).toFixed(1)
      : "0.0";

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="admin-feedback-page">

      {/* Header */}
      <div className="admin-feedback-header">
        <div>
          <span className="feedback-heading-label">
            EVENT OPERATIONS
          </span>

          <h2>Event Feedback</h2>

          <p>
            Review ratings and feedback submitted by your attendees.
          </p>
        </div>

        <div className="feedback-header-actions">
          

          <button
            className="feedback-refresh-btn"
            onClick={fetchFeedback}
            disabled={loading}
          >
            <RefreshCw
              size={17}
              className={loading ? "refresh-spinning" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="feedback-summary">

        <div className="feedback-summary-card">
          <div className="feedback-summary-icon new-icon">
            <MessageSquare size={19} />
          </div>

          <div>
            <h3>{newFeedback}</h3>
            <span>New feedback</span>
          </div>
        </div>

        <div className="feedback-summary-card">
          <div className="feedback-summary-icon week-icon">
            <CalendarDays size={19} />
          </div>

          <div>
            <h3>{weeklyFeedback}</h3>
            <span>This week</span>
          </div>
        </div>

        <div className="feedback-summary-card">
          <div className="feedback-summary-icon rating-icon">
            <Star size={19} />
          </div>

          <div>
            <h3>{averageRating}/5</h3>
            <span>Average rating</span>
          </div>
        </div>

      </div>

      {/* Feedback Inbox */}
      <div className="admin-feedback-content">

        <div className="feedback-inbox-header">
          <div>
            <h3>Feedback Inbox</h3>
            <p>Feedback is ordered by newest first.</p>
          </div>

          <span className="feedback-count">
            Showing {filteredFeedback.length} of {feedbackList.length}
          </span>
        </div>

        {/* Search and Filters */}
        <div className="admin-feedback-toolbar">

          <input
            type="text"
            placeholder="Search event, attendee, email or review..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="feedback-filter-buttons">
            {["All", "New", "Week", "Monthly"].map((filter) => (
              <button
                key={filter}
                className={activeFilter === filter ? "active" : ""}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

        </div>

        {/* Feedback List */}
        {loading ? (
          <div className="admin-feedback-empty">
            Loading feedback...
          </div>
        ) : error ? (
          <div className="admin-feedback-error">
            {error}
          </div>
        ) : filteredFeedback.length === 0 ? (
          <div className="admin-feedback-empty">
            <MessageSquare size={25} />

            <h3>No Feedback Found</h3>

            <p>
              {feedbackList.length === 0
                ? "Attendees have not submitted any feedback yet."
                : "No feedback matches your search or selected date filter."}
            </p>
          </div>
        ) : (
          <div className="admin-feedback-table-wrapper">
            <table className="admin-feedback-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Event Name</th>
                  <th>Attendee Name</th>
                  <th>Email</th>
                  <th>Rating</th>
                  <th>Review</th>
                  <th>Submitted Date</th>
                </tr>
              </thead>

              <tbody>
                {filteredFeedback.map((feedback) => (
                  <tr key={feedback.feedback_id}>
                    <td>{feedback.feedback_id}</td>

                    <td className="feedback-event-name">
                      {feedback.event_title ||
                        `Event #${feedback.event_id}`}
                    </td>

                    <td>
                      {feedback.participant_name || "Unknown"}
                    </td>

                    <td>
                      {feedback.participant_email || "N/A"}
                    </td>

                    <td>
                      <span className="feedback-rating">
                        <span className="feedback-rating-stars">
                          {"★".repeat(Number(feedback.rating || 0))}
                          <span className="feedback-empty-stars">
                            {"★".repeat(
                              5 - Number(feedback.rating || 0)
                            )}
                          </span>
                        </span>

                        <span>{feedback.rating}/5</span>
                      </span>
                    </td>

                    <td className="feedback-review">
                      {feedback.review || "No review provided"}
                    </td>

                    <td>{formatDate(feedback.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && filteredFeedback.length > 0 && (
          <div className="admin-feedback-footer">
            Showing {filteredFeedback.length} of {feedbackList.length} feedback entries
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminFeedback;
