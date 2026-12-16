import React, { useEffect, useState } from 'react';
import {
  getOrganizerSupportRequests,
  replyToSupportRequest
} from '../../services/api';
import '../../styles/admin/OrganizerSupport.css';

const OrganizerSupport = () => {
  const [requests, setRequests] = useState([]);
  const [selectedRequestId, setSelectedRequestId] = useState('');
  const [reply, setReply] = useState('');
  const [status, setStatus] = useState('RESOLVED');

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Selected support request
  const selectedRequest = requests.find(
    item => String(item.support_id) === String(selectedRequestId)
  );

  // Load support requests
  const loadRequests = async () => {
    try {
      setLoading(true);
      setError('');

      const data = await getOrganizerSupportRequests();
      const requestList = Array.isArray(data) ? data : [];

      setRequests(requestList);

      setSelectedRequestId(currentId => {
        const stillExists = requestList.some(
          item => String(item.support_id) === String(currentId)
        );

        if (stillExists) return currentId;

        return requestList.length
          ? String(requestList[0].support_id)
          : '';
      });

    } catch (err) {
      setError(err.message || 'Failed to load support requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  // Select request and prepare its status
  const handleSelectRequest = (item) => {
    setSelectedRequestId(String(item.support_id));
    setReply('');

    setStatus(
      item.status === 'PENDING' ? 'IN_PROGRESS' : item.status
    );

    setError('');
    setSuccess('');
  };

  // Summary counts
  const newCount = requests.filter(
    item => item.status === 'PENDING'
  ).length;

  const progressCount = requests.filter(
    item => item.status === 'IN_PROGRESS'
  ).length;

  const resolvedCount = requests.filter(
    item => item.status === 'RESOLVED'
  ).length;

  // Search and filter
  const filteredRequests = requests.filter(item => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (item.attendee_name || '').toLowerCase().includes(searchText) ||
      (item.event_name || '').toLowerCase().includes(searchText) ||
      (item.issue_type || '').toLowerCase().includes(searchText) ||
      (item.message || '').toLowerCase().includes(searchText);

    const matchesFilter =
      filter === 'ALL' ||
      (filter === 'NEW' && item.status === 'PENDING') ||
      item.status === filter;

    return matchesSearch && matchesFilter;
  });

  // Send reply
  const handleReply = async () => {
    if (!selectedRequest) {
      setError('Please select a support request.');
      return;
    }

    if (!reply.trim()) {
      setError('Please write a reply before sending.');
      setSuccess('');
      return;
    }

    try {
      setSending(true);
      setError('');
      setSuccess('');

      await replyToSupportRequest(
        selectedRequest.support_id,
        reply.trim(),
        status
      );

      setSuccess(
        'Reply sent successfully. The attendee will receive a notification.'
      );

      setReply('');

      await loadRequests();

    } catch (err) {
      setError(err.message || 'Failed to send reply.');
    } finally {
      setSending(false);
    }
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return 'Not available';

    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Display status
  const getStatusLabel = (value) => {
    if (value === 'PENDING') return 'New';
    if (value === 'IN_PROGRESS') return 'In Progress';
    return 'Resolved';
  };

  return (
    <div className="organizer-support">

      {/* HERO SECTION */}
      <section className="support-hero">

        <div className="support-hero-content">
          <span className="support-hero-label">
            ORGANIZER SUPPORT DESK
          </span>

          <h1>
            Support, <span>understood.</span>
          </h1>

          <p>
            Respond to attendee questions, resolve event issues,
            and keep every support request on track.
          </p>

          <div className="support-hero-info">
            <span className="support-live-dot"></span>

            <div>
              <small>SUPPORT OVERVIEW</small>
              <strong>
                {requests.length} total support requests
              </strong>
            </div>

            <div className="support-hero-divider"></div>

            <div>
              <small>OPEN REQUESTS</small>
              <strong>{newCount + progressCount} awaiting resolution</strong>
            </div>
          </div>
        </div>

        <div className="support-hero-icon">
          <div className="support-icon-circle">
            <span>✉</span>
          </div>
          <small>ATTENDEE CARE</small>
        </div>

        <div className="support-hero-decoration support-decoration-one"></div>
        <div className="support-hero-decoration support-decoration-two"></div>

      </section>

      {/* ALERTS */}
      {error && (
        <div className="support-alert support-error">
          <span>!</span>
          {error}
        </div>
      )}

      {success && (
        <div className="support-alert support-success">
          <span>✓</span>
          {success}
        </div>
      )}

      {/* SUMMARY */}
      <section className="support-summary">

        <div className="support-summary-item">
          <div className="summary-icon summary-new">✉</div>
          <div>
            <small>NEW REQUESTS</small>
            <h3>{newCount}</h3>
          </div>
        </div>

        <div className="support-summary-item">
          <div className="summary-icon summary-progress">◷</div>
          <div>
            <small>IN PROGRESS</small>
            <h3>{progressCount}</h3>
          </div>
        </div>

        <div className="support-summary-item">
          <div className="summary-icon summary-resolved">✓</div>
          <div>
            <small>RESOLVED</small>
            <h3>{resolvedCount}</h3>
          </div>
        </div>

      </section>

      {/* MAIN TWO-COLUMN LAYOUT */}
      <section className="support-workspace">

        {/* LEFT: REPLY FORM */}
        <div className="support-compose-panel">

          <div className="support-panel-heading">
            <div className="support-panel-icon">▤</div>

            <div>
              <small>COMPOSE</small>
              <h2>Reply to attendee</h2>
            </div>
          </div>

          {loading ? (

            <div className="support-compose-empty">
              Loading support requests...
            </div>

          ) : requests.length === 0 ? (

            <div className="support-compose-empty">
              <div className="support-empty-symbol">✉</div>
              <h3>No requests to reply to</h3>
              <p>New attendee enquiries will appear here.</p>
            </div>

          ) : (

            <>
              <div className="support-form-group">
                <label htmlFor="support-request-select">
                  Choose support request
                </label>

                <select
                  id="support-request-select"
                  value={selectedRequestId}
                  onChange={(e) => {
                    const selected = requests.find(
                      item => String(item.support_id) === e.target.value
                    );

                    if (selected) handleSelectRequest(selected);
                  }}
                >
                  {requests.map(item => (
                    <option
                      key={item.support_id}
                      value={item.support_id}
                    >
                      #{item.support_id} - {item.issue_type} ({item.attendee_name || 'Attendee'})
                    </option>
                  ))}
                </select>
              </div>

              {selectedRequest && (
                <>
                  {/* SELECTED ATTENDEE DETAILS */}
                  <div className="support-selected-info">

                    <div className="support-selected-top">
                      <span className="support-selected-label">
                        SELECTED REQUEST
                      </span>

                      <span className={`support-status ${selectedRequest.status.toLowerCase()}`}>
                        {getStatusLabel(selectedRequest.status)}
                      </span>
                    </div>

                    <h3>{selectedRequest.issue_type}</h3>

                    <div className="support-selected-details">
                      <p>
                        <span>Attendee</span>
                        <strong>
                          {selectedRequest.attendee_name || `User #${selectedRequest.user_id}`}
                        </strong>
                      </p>

                      <p>
                        <span>Event</span>
                        <strong>
                          {selectedRequest.event_name || 'General Support'}
                        </strong>
                      </p>

                      <p>
                        <span>Submitted</span>
                        <strong>{formatDate(selectedRequest.created_at)}</strong>
                      </p>
                    </div>

                    <div className="support-attendee-message">
                      <strong>Attendee message</strong>
                      <p>{selectedRequest.message}</p>
                    </div>

                  </div>

                  {/* PREVIOUS REPLY */}
                  {selectedRequest.admin_reply && (
                    <div className="support-previous-reply">
                      <strong>Previous organizer reply</strong>
                      <p>{selectedRequest.admin_reply}</p>
                    </div>
                  )}

                  {/* REPLY INPUT */}
                  <div className="support-form-group support-reply-group">
                    <label htmlFor="support-reply">
                      Your reply
                    </label>

                    <textarea
                      id="support-reply"
                      rows="5"
                      placeholder="Write a helpful response to the attendee..."
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                    />

                    <small className="support-input-hint">
                      Your response will be sent as an attendee notification.
                    </small>
                  </div>

                  {/* STATUS AND SEND */}
                  <div className="support-compose-actions">

                    <div className="support-form-group support-status-field">
                      <label htmlFor="support-status">
                        Request status
                      </label>

                      <select
                        id="support-status"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                      >
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="RESOLVED">Resolved</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      className="support-send-button"
                      onClick={handleReply}
                      disabled={sending || !selectedRequest}
                    >
                      {sending ? 'Sending...' : 'Send reply'}
                      <span>↗</span>
                    </button>

                  </div>
                </>
              )}
            </>
          )}

        </div>

        {/* RIGHT: SUPPORT INBOX */}
        <div className="support-log-panel">

          <div className="support-log-header">
            <div>
              <small>THE SUPPORT INBOX</small>
              <h2>Attendee requests</h2>
            </div>

            <button
              className="support-refresh-button"
              onClick={loadRequests}
              disabled={loading}
              title="Refresh requests"
            >
              ↻
            </button>
          </div>

          {/* SEARCH */}
          <div className="support-log-toolbar">
            <div className="support-log-search">
              <span>⌕</span>

              <input
                type="text"
                placeholder="Search attendee, event or message..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="support-log-filters">
              {[
                { label: 'All', value: 'ALL' },
                { label: 'New', value: 'NEW' },
                { label: 'In progress', value: 'IN_PROGRESS' },
                { label: 'Resolved', value: 'RESOLVED' }
              ].map(item => (
                <button
                  key={item.value}
                  type="button"
                  className={filter === item.value ? 'active' : ''}
                  onClick={() => setFilter(item.value)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* REQUEST LIST */}
          <div className="support-log-list">

            {loading ? (

              <div className="support-log-empty">
                Loading requests...
              </div>

            ) : filteredRequests.length === 0 ? (

              <div className="support-log-empty">
                <div className="support-empty-symbol">✉</div>
                <h3>No support requests found</h3>
                <p>Try another search or status filter.</p>
              </div>

            ) : (

              filteredRequests.map(item => (
                <button
                  type="button"
                  key={item.support_id}
                  className={`support-log-item ${
                    String(selectedRequestId) === String(item.support_id)
                      ? 'selected'
                      : ''
                  }`}
                  onClick={() => handleSelectRequest(item)}
                >

                  <div className="support-log-item-top">
                    <span className="support-log-number">
                      REQUEST #{item.support_id}
                    </span>

                    <span className={`support-status ${item.status.toLowerCase()}`}>
                      {getStatusLabel(item.status)}
                    </span>
                  </div>

                  <h3>{item.issue_type}</h3>

                  <p className="support-log-message">
                    {item.message}
                  </p>

                  <div className="support-log-item-footer">
                    <span>
                      {item.attendee_name || `User #${item.user_id}`}
                    </span>

                    <span>{formatDate(item.created_at)}</span>
                  </div>

                  <div className="support-log-event">
                    {item.event_name || 'General Support'}
                  </div>

                </button>
              ))

            )}

          </div>

          <div className="support-log-footer">
            Showing {filteredRequests.length} of {requests.length} requests
          </div>

        </div>

      </section>
    </div>
  );
};

export default OrganizerSupport;