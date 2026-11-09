import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Users,
  Mail,
  Phone,
  CalendarDays,
  ChevronDown,
  RefreshCw,
  UserRound,
  X,
} from 'lucide-react';

import { getAdminParticipants } from '../../services/api';
import '../../styles/admin/Participants.css';

const Participants = () => {
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [eventFilter, setEventFilter] = useState('ALL');

  const fetchParticipants = async () => {
    try {
      setLoading(true);
      setError('');

      const data = await getAdminParticipants();

      setParticipants(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch participants:', err);
      setError(
        err.message || 'Failed to load participants.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParticipants();
  }, []);

  const API_BASE_URL = 'http://localhost:8000';

    const getProfileImageUrl = (imageUrl) => {
    if (!imageUrl) return null;

    if (
        imageUrl.startsWith('http://') ||
        imageUrl.startsWith('https://')
    ) {
        return imageUrl;
    }

    if (imageUrl.startsWith('/')) {
        return `${API_BASE_URL}${imageUrl}`;
    }

    return `${API_BASE_URL}/${imageUrl}`;
    };

  const eventOptions = useMemo(() => {
    const events = participants
      .map((participant) => participant.event_title)
      .filter(Boolean);

    return [...new Set(events)].sort();
  }, [participants]);

  const statusOptions = useMemo(() => {
    const statuses = participants
      .map((participant) => participant.status)
      .filter(Boolean);

    return [...new Set(statuses)].sort();
  }, [participants]);

  const filteredParticipants = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return participants.filter((participant) => {
      const matchesSearch =
        !search ||
        String(participant.participant_name || '')
          .toLowerCase()
          .includes(search) ||
        String(participant.email || '')
          .toLowerCase()
          .includes(search) ||
        String(participant.phone || '')
          .toLowerCase()
          .includes(search) ||
        String(participant.registration_number || '')
          .toLowerCase()
          .includes(search) ||
        String(participant.event_title || '')
          .toLowerCase()
          .includes(search);

      const matchesStatus =
        statusFilter === 'ALL' ||
        participant.status === statusFilter;

      const matchesEvent =
        eventFilter === 'ALL' ||
        participant.event_title === eventFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesEvent
      );
    });
  }, [
    participants,
    searchTerm,
    statusFilter,
    eventFilter,
  ]);

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('ALL');
    setEventFilter('ALL');
  };

  const hasFilters =
    searchTerm ||
    statusFilter !== 'ALL' ||
    eventFilter !== 'ALL';

  const formatDate = (dateValue) => {
    if (!dateValue) return '—';

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return '—';
    }

    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatAmount = (amount, currency = 'INR') => {
    if (
      amount === null ||
      amount === undefined ||
      amount === ''
    ) {
      return '—';
    }

    const numericAmount = Number(amount);

    if (Number.isNaN(numericAmount)) {
      return amount;
    }

    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency || 'INR',
      maximumFractionDigits: 2,
    }).format(numericAmount);
  };

  const getStatusClass = (status) => {
    switch (String(status || '').toUpperCase()) {
      case 'CONFIRMED':
        return 'participant-status confirmed';

      case 'PENDING_PAYMENT':
        return 'participant-status pending';

      case 'CANCELLED':
        return 'participant-status cancelled';

      case 'REJECTED':
        return 'participant-status rejected';

      default:
        return 'participant-status default';
    }
  };

  const getInitials = (name) => {
    if (!name) return 'U';

    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join('');
  };

  return (
    <div className="participants-page">
      {/* Page Header */}
      <div className="participants-header">
        <div>
          <div className="participants-title-row">
            <div className="participants-title-icon">
              <Users size={24} />
            </div>

            <div>
              <h1>Participants</h1>
              <p>
                Manage and view participants registered
                for your events.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="participants-refresh-btn"
          onClick={fetchParticipants}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? 'participants-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="participants-stats">
        <div className="participant-stat-card">
          <div className="participant-stat-icon blue">
            <Users size={20} />
          </div>

          <div>
            <span>Total Participants</span>
            <strong>{participants.length}</strong>
          </div>
        </div>

        <div className="participant-stat-card">
          <div className="participant-stat-icon green">
            <UserRound size={20} />
          </div>

          <div>
            <span>Confirmed</span>
            <strong>
              {
                participants.filter(
                  (item) =>
                    String(item.status).toUpperCase() ===
                    'CONFIRMED'
                ).length
              }
            </strong>
          </div>
        </div>

        <div className="participant-stat-card">
          <div className="participant-stat-icon orange">
            <CalendarDays size={20} />
          </div>

          <div>
            <span>Events</span>
            <strong>{eventOptions.length}</strong>
          </div>
        </div>
      </div>

      {/* Main Card */}
      <div className="participants-card">
        {/* Toolbar */}
        <div className="participants-toolbar">
          <div className="participants-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search participants, email, phone, event..."
              value={searchTerm}
              onChange={(e) =>
                setSearchTerm(e.target.value)
              }
            />

            {searchTerm && (
              <button
                type="button"
                className="participants-clear-search"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="participants-filters">
            <div className="participants-select-wrapper">
              <select
                value={eventFilter}
                onChange={(e) =>
                  setEventFilter(e.target.value)
                }
              >
                <option value="ALL">
                  All Events
                </option>

                {eventOptions.map((event) => (
                  <option key={event} value={event}>
                    {event}
                  </option>
                ))}
              </select>

              <ChevronDown size={16} />
            </div>

            <div className="participants-select-wrapper">
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value)
                }
              >
                <option value="ALL">
                  All Statuses
                </option>

                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {String(status)
                      .replaceAll('_', ' ')
                      .toLowerCase()
                      .replace(/\b\w/g, (char) =>
                        char.toUpperCase()
                      )}
                  </option>
                ))}
              </select>

              <ChevronDown size={16} />
            </div>

            {hasFilters && (
              <button
                type="button"
                className="participants-clear-filters"
                onClick={clearFilters}
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Result information */}
        <div className="participants-result-bar">
          <span>
            Showing{' '}
            <strong>
              {filteredParticipants.length}
            </strong>{' '}
            of{' '}
            <strong>{participants.length}</strong>{' '}
            participants
          </span>
        </div>

        {/* Error */}
        {error && (
          <div className="participants-error">
            <div>
              <strong>Unable to load participants</strong>
              <p>{error}</p>
            </div>

            <button
              type="button"
              onClick={fetchParticipants}
            >
              Try Again
            </button>
          </div>
        )}

        {/* Loading */}
        {loading && !error && (
          <div className="participants-loading">
            <RefreshCw
              size={28}
              className="participants-spin"
            />
            <p>Loading participants...</p>
          </div>
        )}

        {/* Empty */}
        {!loading &&
          !error &&
          filteredParticipants.length === 0 && (
            <div className="participants-empty">
              <div className="participants-empty-icon">
                <Users size={30} />
              </div>

              <h3>
                {hasFilters
                  ? 'No participants found'
                  : 'No participants yet'}
              </h3>

              <p>
                {hasFilters
                  ? 'Try changing your search or filters.'
                  : 'Participants will appear here when they register for your events.'}
              </p>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}

        {/* Table */}
        {!loading &&
          !error &&
          filteredParticipants.length > 0 && (
            <div className="participants-table-wrapper">
              <table className="participants-table">
                <thead>
                  <tr>
                    <th>Participant</th>
                    <th>Contact</th>
                    <th>Event</th>
                    <th>Registration</th>
                    <th>Status</th>
                    <th>Amount</th>
                    <th>Registered</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredParticipants.map(
                    (participant) => (
                      <tr
                        key={
                          participant.registration_id ||
                          `${participant.participant_id}-${participant.event_id}`
                        }
                      >
                        {/* Participant */}
                        <td>
                        <div className="participant-person">
                            {participant.profile_image_url ? (
                            <img
                                src={getProfileImageUrl(
                                participant.profile_image_url
                                )}
                                alt={
                                participant.participant_name ||
                                'Participant'
                                }
                                className="participant-avatar-image"
                                onError={(e) => {
                                e.currentTarget.style.display = 'none';

                                const placeholder =
                                    e.currentTarget.parentElement.querySelector(
                                    '.participant-avatar-placeholder'
                                    );

                                if (placeholder) {
                                    placeholder.style.display = 'flex';
                                }
                                }}
                            />
                            ) : null}

                            <div
                            className="participant-avatar participant-avatar-placeholder"
                            style={{
                                display: participant.profile_image_url
                                ? 'none'
                                : 'flex',
                            }}
                            >
                            {getInitials(
                                participant.participant_name
                            )}
                            </div>

                            {/* Participant Name */}
                            <div className="participant-info">
                            <strong>
                                {participant.participant_name || 'Unknown Participant'}
                            </strong>
                            </div>
                        </div>
                        </td>

                        {/* Contact */}
                        <td>
                          <div className="participant-contact">
                            <span>
                              <Mail size={14} />
                              {participant.email || '—'}
                            </span>

                            {participant.phone && (
                              <span>
                                <Phone size={14} />
                                {participant.phone}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Event */}
                        <td>
                          <div className="participant-event">
                            <strong>
                              {participant.event_title ||
                                '—'}
                            </strong>

                            {participant.event_id && (
                              <span>
                                Event #{participant.event_id}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Registration */}
                        <td>
                          <span className="registration-number">
                            {participant.registration_number ||
                              '—'}
                          </span>
                        </td>

                        {/* Status */}
                        <td>
                          <span
                            className={getStatusClass(
                              participant.status
                            )}
                          >
                            {String(
                              participant.status || 'UNKNOWN'
                            )
                              .replaceAll('_', ' ')
                              .toLowerCase()
                              .replace(/\b\w/g, (char) =>
                                char.toUpperCase()
                              )}
                          </span>
                        </td>

                        {/* Amount */}
                        <td>
                          <span className="participant-amount">
                            {formatAmount(
                              participant.total_amount,
                              participant.currency
                            )}
                          </span>
                        </td>

                        {/* Date */}
                        <td>
                          <div className="participant-date">
                            <CalendarDays size={14} />
                            {formatDate(
                              participant.registered_at
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}
      </div>
    </div>
  );
};

export default Participants;