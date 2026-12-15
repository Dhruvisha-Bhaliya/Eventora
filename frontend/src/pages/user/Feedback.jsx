
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getMyRegistrations,
  getMyFeedback,
  submitEventFeedback,
} from "../../services/api";

import "../../styles/user/Feedback.css";

const Feedback = () => {
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState("");
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Fetch logged-in user's registered events
  useEffect(() => {
    const fetchRegisteredEvents = async () => {
      try {
        setLoading(true);

        // Get events registered by logged-in user
        const registrations = await getMyRegistrations();

        // Get feedback already submitted by this user
        const feedbackList = await getMyFeedback();

        // Remove events for which feedback is already submitted
        const submittedEventIds = feedbackList.map(
          (feedback) => Number(feedback.event_id)
        );

        const availableEvents = registrations.filter(
          (event) =>
            !submittedEventIds.includes(Number(event.event_id))
        );

        setEvents(availableEvents);

      } catch (err) {
        setError(err.message || "Failed to load registered events.");
      } finally {
        setLoading(false);
      }
    };

    fetchRegisteredEvents();
  }, []);

  // Submit feedback
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!eventId) {
      setError("Please select an event.");
      return;
    }

    if (rating === 0) {
      setError("Please select a rating.");
      return;
    }

    if (!review.trim()) {
      setError("Please write your feedback.");
      return;
    }

    try {
      setSubmitting(true);

      // Submit feedback for logged-in user
      const response = await submitEventFeedback({
        event_id: Number(eventId),
        rating: rating,
        review: review.trim(),
      });

      setMessage(
        response.message || "Your feedback has been submitted successfully!"
      );

      // Remove submitted event from dropdown
      setEvents((previousEvents) =>
        previousEvents.filter(
          (event) => Number(event.event_id) !== Number(eventId)
        )
      );

      setEventId("");
      setRating(0);
      setReview("");

    } catch (err) {
      setError(err.message || "Failed to submit feedback.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="feedback-page">
      <div className="feedback-container">
        <button
        type="button"
        className="feedback-back"
        onClick={() => navigate("/")}
        >
          ← Back to Home
        </button>
        <div className="feedback-header">
          <h2>Share Your Feedback</h2>
          <p>
            Your feedback helps us improve future events.
          </p>
        </div>

        {message && (
          <div className="feedback-success">
            ✓ {message}
          </div>
        )}

        {error && (
          <div className="feedback-error">
            {error}
          </div>
        )}

        {loading ? (
          <p className="feedback-loading">
            Loading your registered events...
          </p>
        ) : events.length === 0 ? (
          <div className="feedback-empty">
            <h3>No Events Available for Feedback</h3>
            <p>
              You have either not registered for any events
              or already submitted feedback for your registered events.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>

            <div className="feedback-group">
              <label>Select Event</label>

              <select
                value={eventId}
                onChange={(e) => setEventId(e.target.value)}
              >
                <option value="">-- Select an Event --</option>

                {events.map((event) => (
                  <option
                    key={event.registration_id || event.event_id}
                    value={event.event_id}
                  >
                    {event.event_title}
                  </option>
                ))}
              </select>
            </div>

            <div className="feedback-group">
              <label>Rate Your Experience</label>

              <div className="feedback-stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={star <= rating ? "active" : ""}
                    onClick={() => setRating(star)}
                  >
                    ★
                  </button>
                ))}
              </div>

              <p className="rating-text">
                {rating === 0
                  ? "Select your rating"
                  : `${rating} out of 5 stars`}
              </p>
            </div>

            <div className="feedback-group">
              <label>Write Your Review</label>

              <textarea
                rows="5"
                placeholder="Share your experience about this event..."
                value={review}
                onChange={(e) => setReview(e.target.value)}
                maxLength={1000}
              />

              <small>{review.length}/1000 characters</small>
            </div>

            <button
              type="submit"
              className="feedback-submit"
              disabled={submitting}
            >
              {submitting ? "Submitting..." : "Submit Feedback"}
            </button>

          </form>
        )}

      </div>
    </div>
  );
};

export default Feedback;
