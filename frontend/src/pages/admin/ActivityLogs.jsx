import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
  Filter,
  Monitor,
  Smartphone,
  Tablet,
  Timer,
  X,
  RefreshCcw,
} from 'lucide-react';

import { getAdminActivityLogs } from '../../services/api';
import '../../styles/admin/ActivityLogs.css';

const PAGE_SIZE = 5;

const actionLabels = {
  CREATE: 'Created',
  UPDATE: 'Updated',
  DELETE: 'Deleted',
  CANCEL: 'Cancelled',
  CHECK_IN: 'Checked in',
  LOGIN: 'Logged in',
};

const entityLabels = {
  EVENT: 'Event',
  CATEGORY: 'Category',
  USER: 'Account',
  AUTH: 'Authentication',
  PROFILE: 'Profile',
  INTERESTS: 'Interests',
  NOTIFICATION: 'Notification',
  ANNOUNCEMENT: 'Announcement',
  FEEDBACK: 'Feedback',
  CONTACT_MESSAGE: 'Contact message',
  SPEAKER: 'Speaker',
  EVENT_SESSION: 'Event session',
  SESSION_SPEAKERS: 'Session speakers',
  CUSTOM_FIELD: 'Custom field',
  REGISTRATION: 'Registration',
  TICKET: 'Ticket',
  WAITLIST: 'Waitlist',
  PAYMENT: 'Payment',
  ATTENDANCE_SETTINGS: 'Attendance settings',
  ATTENDANCE_CUTOFF: 'Attendance cutoff',
  CHECK_IN_CODE: 'Check-in code',
  ATTENDANCE: 'Attendance',
};

const formatDate = (value) =>
  new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));

const formatFullDate = (value) =>
  new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'full',
    timeStyle: 'long',
  }).format(new Date(value));

const formatDateOnly = (value) =>
  new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(value));

const formatTimeOnly = (value) =>
  new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
    timeZoneName: 'short',
  }).format(new Date(value));

const formatDuration = (milliseconds) => {
  if (milliseconds === null || milliseconds === undefined) {
    return 'Not recorded';
  }
  if (milliseconds < 1000) {
    return `${milliseconds} ms`;
  }
  if (milliseconds < 60_000) {
    return `${(milliseconds / 1000).toFixed(2)} sec`;
  }
  return `${(milliseconds / 60_000).toFixed(2)} min`;
};

const BrowserIcon = ({ name }) => {
  const browserName = (name || '').toLowerCase();
  if (browserName.includes('chrome')) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#fbbc04" />
        <path d="M12 2a10 10 0 0 1 8.66 5H12a6 6 0 0 0-5.2 3L2.65 7A10 10 0 0 1 12 2Z" fill="#ea4335" />
        <path d="M2.65 7 6.8 10a6 6 0 0 0 0 6l-4.15 3A10 10 0 0 1 2.65 7Z" fill="#34a853" />
        <path d="M12 18a6 6 0 0 0 5.2-3h4.15A10 10 0 0 1 12 22a10 10 0 0 1-9.35-3l4.15-3A6 6 0 0 0 12 18Z" fill="#4285f4" />
        <circle cx="12" cy="12" r="4.2" fill="#fff" />
        <circle cx="12" cy="12" r="3.2" fill="#4285f4" />
      </svg>
    );
  }
  if (browserName.includes('firefox')) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#ff7139" />
        <path d="M17.8 8.4c-1.2-2.7-4.1-4.6-7.4-4.6-3.7 0-6.7 2.6-6.7 6.2 0 4 3.2 7.2 7.3 7.2 3.8 0 6.9-2.7 7.2-6.1-.8 1.6-2.4 2.7-4.3 2.7-2.6 0-4.7-1.8-4.7-4.2 0-1.6.9-3 2.2-3.7-.1 1.6.7 2.7 2.1 3.1.8-1.3 2.2-1.6 4.3-.6Z" fill="#ffb000" />
        <circle cx="12.2" cy="12.4" r="2.1" fill="#7c2d12" />
      </svg>
    );
  }
  if (browserName.includes('edge')) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#0f766e" />
        <path d="M18.7 15.1c-1.3 2.2-3.5 3.5-6.2 3.5-3.4 0-6.1-2.2-6.7-5.3 1.2 1.2 3 1.9 5.2 1.9 3.3 0 5.7-1.5 5.7-3.8 0-2-1.7-3.7-4.4-3.7-4.1 0-7.1 3-7.1 7.1 0 3.9 3.1 7.2 7.4 7.2 3.2 0 5.8-1.6 7.3-4.1l-1.2-2.8Z" fill="#fff" />
      </svg>
    );
  }
  if (browserName.includes('safari')) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#0ea5e9" />
        <path d="m15.8 8.2-2.2 5.4-5.4 2.2 2.2-5.4 5.4-2.2Z" fill="#fff" />
        <path d="m15.8 8.2-2.2 5.4-3.2-3.2 5.4-2.2Z" fill="#ef4444" />
      </svg>
    );
  }
  if (browserName.includes('opera')) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#dc2626" />
        <ellipse cx="12" cy="12" r="5.2" ry="7.4" fill="#fff" />
        <ellipse cx="12" cy="12" r="3.3" ry="6.2" fill="#dc2626" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#64748b" />
      <circle cx="12" cy="12" r="5.5" fill="none" stroke="#fff" strokeWidth="1.5" />
      <path d="M2.5 12h19M12 2.5c2.4 2.8 3.6 6 3.6 9.5S14.4 18.7 12 21.5C9.6 18.7 8.4 15.5 8.4 12S9.6 5.3 12 2.5Z" fill="none" stroke="#fff" strokeWidth="1.5" />
    </svg>
  );
};

const DeviceIcon = ({ deviceType }) => {
  const type = (deviceType || '').toLowerCase();
  if (type === 'mobile') return <Smartphone size={17} />;
  if (type === 'tablet') return <Tablet size={17} />;
  return <Monitor size={17} />;
};

const ActivityLogs = () => {
  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedLog, setSelectedLog] = useState(null);
  const [filters, setFilters] = useState({
    action: '',
    entity_type: '',
    start_date: '',
    end_date: '',
  });

  const requestFilters = useMemo(
    () => ({
      page,
      page_size: PAGE_SIZE,
      ...filters,
    }),
    [filters, page]
  );

  useEffect(() => {
    let ignore = false;

    const loadLogs = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getAdminActivityLogs(requestFilters);
        if (!ignore) {
          setLogs(data.items);
          setPages(data.pages);
          setTotal(data.total);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Failed to load activity logs.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadLogs();
    return () => {
      ignore = true;
    };
  }, [requestFilters, refreshKey]);

  useEffect(() => {
    if (!selectedLog) return undefined;

    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setSelectedLog(null);
      }
    };

    document.addEventListener('keydown', closeOnEscape);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.body.style.overflow = '';
    };
  }, [selectedLog]);

  const updateFilter = (field, value) => {
    setFilters((current) => ({ ...current, [field]: value }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({
      action: '',
      entity_type: '',
      start_date: '',
      end_date: '',
    });
    setPage(1);
  };

  const firstRecord = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const lastRecord = Math.min(page * PAGE_SIZE, total);
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <section className="activity-log-page">
      <header className="activity-log-header">
        <div>
          <span className="activity-log-eyebrow">Security and audit</span>
          <h1>Activity Logs</h1>
          <p>Review account access and changes made across Eventora.</p>
        </div>
        <button
          type="button"
          className="activity-log-refresh"
          onClick={() => setRefreshKey((current) => current + 1)}
          disabled={loading}
        >
          <RefreshCcw size={16} />
          Refresh
        </button>
      </header>

      <div className="activity-log-filter-card">
        <div className="activity-log-filter-heading">
          <span>
            <Filter size={16} />
            Filter records
          </span>
          {hasFilters && <small>Filters active</small>}
        </div>

        <div className="activity-log-filters">
          <label>
            Action
            <select
              value={filters.action}
              onChange={(event) => updateFilter('action', event.target.value)}
            >
              <option value="">All actions</option>
              <option value="CREATE">Created</option>
              <option value="UPDATE">Updated</option>
              <option value="DELETE">Deleted</option>
              <option value="CANCEL">Cancelled</option>
              <option value="CHECK_IN">Checked in</option>
              <option value="LOGIN">Logged in</option>
            </select>
          </label>

          <label>
            Module
            <select
              value={filters.entity_type}
              onChange={(event) =>
                updateFilter('entity_type', event.target.value)
              }
            >
              <option value="">All modules</option>
              {Object.entries(entityLabels).map(([value, label]) => (
                <option value={value} key={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label>
            From
            <input
              type="date"
              value={filters.start_date}
              onChange={(event) =>
                updateFilter('start_date', event.target.value)
              }
            />
          </label>

          <label>
            To
            <input
              type="date"
              value={filters.end_date}
              onChange={(event) =>
                updateFilter('end_date', event.target.value)
              }
            />
          </label>

          <button
            type="button"
            className="activity-log-clear"
            onClick={clearFilters}
            disabled={!hasFilters}
          >
            Clear filters
          </button>
        </div>
      </div>

      {error && <div className="activity-log-error">{error}</div>}

      <div className="activity-log-card">
        <div className="activity-log-summary">
          <strong>{total} records</strong>
          <span>
            {loading
              ? 'Loading...'
              : total > 0
                ? `Showing ${firstRecord}-${lastRecord}`
                : 'No records'}
          </span>
        </div>

        {loading ? (
          <div className="activity-log-empty">
            <Clock3 size={24} />
            <strong>Loading activity logs</strong>
          </div>
        ) : logs.length === 0 ? (
          <div className="activity-log-empty">
            <Clock3 size={24} />
            <strong>No activity found</strong>
            <p>Try changing the filters or refresh the page.</p>
          </div>
        ) : (
          <div className="activity-log-list">
            {logs.map((log) => {
              const metadata = log.request_metadata || {};
              return (
                <button
                  type="button"
                  className="activity-log-row"
                  key={log.log_id}
                  onClick={() => setSelectedLog(log)}
                  aria-label={`View full activity log ${log.log_id}`}
                >
                  <span className="activity-log-user">
                    <strong>{log.user_name}</strong>
                    <span>{log.user_email}</span>
                    <small>{log.user_role}</small>
                  </span>

                  <span className="activity-log-details">
                    <span className="activity-log-action-line">
                      <span
                        className={`activity-log-action action-${log.action.toLowerCase()}`}
                      >
                        {actionLabels[log.action] || log.action}
                      </span>
                      <span className="activity-log-module">
                        {entityLabels[log.entity_type] || log.entity_type}
                      </span>
                    </span>
                    <span className="activity-log-summary-text">
                      {log.description || `${log.action} ${log.entity_type}`}
                    </span>
                  </span>

                  <span className="activity-log-browser">
                    <span className="activity-log-browser-icon">
                      <BrowserIcon name={metadata.browser_name} />
                    </span>
                    <span>
                      <strong>{metadata.browser_name || 'Browser unavailable'}</strong>
                      <small>{metadata.operating_system || 'OS unavailable'}</small>
                    </span>
                  </span>

                  <span className="activity-log-duration">
                    <Timer size={15} />
                    {formatDuration(log.duration_ms)}
                  </span>

                  <time dateTime={log.created_at}>
                    {formatDate(log.created_at)}
                  </time>
                </button>
              );
            })}
          </div>
        )}

        {pages > 1 && (
          <div className="activity-log-pagination">
            <span>
              Page {page} of {pages}
            </span>
            <div>
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page === 1}
                aria-label="Previous page"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() =>
                  setPage((current) => Math.min(pages, current + 1))
                }
                disabled={page === pages}
                aria-label="Next page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {selectedLog && (
        <div
          className="activity-log-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedLog(null);
            }
          }}
        >
          <section
            className="activity-log-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="activity-log-modal-title"
          >
            <header className="activity-log-modal-header">
              <div>
                <span>Activity record #{selectedLog.log_id}</span>
                <h2 id="activity-log-modal-title">
                  {actionLabels[selectedLog.action] || selectedLog.action}{' '}
                  {entityLabels[selectedLog.entity_type] ||
                    selectedLog.entity_type}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                aria-label="Close activity details"
              >
                <X size={18} />
              </button>
            </header>

            <div className="activity-log-modal-content">
              <section className="activity-log-summary-panel">
                <div className="activity-log-summary-panel-copy">
                  <span>Activity summary</span>
                  <p>
                    {selectedLog.description ||
                      `${selectedLog.action} ${selectedLog.entity_type}`}
                  </p>
                </div>
                <span
                  className={`activity-log-action action-${selectedLog.action.toLowerCase()}`}
                >
                  {actionLabels[selectedLog.action] || selectedLog.action}
                </span>
              </section>

              <section className="activity-log-metric-grid">
                <div className="activity-log-metric-card">
                  <span>User</span>
                  <strong>{selectedLog.user_name}</strong>
                  <small>{selectedLog.user_email}</small>
                </div>
                <div className="activity-log-metric-card">
                  <span>Role</span>
                  <strong>{selectedLog.user_role}</strong>
                  <small>Account permission level</small>
                </div>
                <div className="activity-log-metric-card">
                  <span>Module</span>
                  <strong>
                    {entityLabels[selectedLog.entity_type] ||
                      selectedLog.entity_type}
                  </strong>
                  <small>Entity #{selectedLog.entity_id ?? 'N/A'}</small>
                </div>
                <div className="activity-log-metric-card">
                  <span>Request duration</span>
                  <strong>{formatDuration(selectedLog.duration_ms)}</strong>
                  <small>Time to complete this action</small>
                </div>
              </section>

              <section className="activity-log-date-grid">
                <div className="activity-log-date-card">
                  <Clock3 size={19} />
                  <div>
                    <span>Date</span>
                    <strong>{formatDateOnly(selectedLog.created_at)}</strong>
                  </div>
                </div>
                <div className="activity-log-date-card">
                  <Timer size={19} />
                  <div>
                    <span>Time</span>
                    <strong>{formatTimeOnly(selectedLog.created_at)}</strong>
                  </div>
                </div>
              </section>

              <section className="activity-log-reference-panel">
                <div>
                  <span>Log ID</span>
                  <strong>#{selectedLog.log_id}</strong>
                </div>
                <div>
                  <span>Event ID</span>
                  <strong>
                    {selectedLog.event_id === null
                      ? 'Not applicable'
                      : `#${selectedLog.event_id}`}
                  </strong>
                </div>
                <div>
                  <span>IP address</span>
                  <strong>{selectedLog.ip_address || 'Not recorded'}</strong>
                </div>
              </section>

              <div className="activity-log-device-panel">
                <div className="activity-log-device-title">
                  <span className="activity-log-device-icon">
                    <BrowserIcon
                      name={selectedLog.request_metadata?.browser_name}
                    />
                  </span>
                  <div>
                    <span>Browser and device</span>
                    <strong>
                      {selectedLog.request_metadata?.browser_name ||
                        'Browser unavailable'}
                      {selectedLog.request_metadata?.browser_version
                        ? ` ${selectedLog.request_metadata.browser_version}`
                        : ''}
                    </strong>
                  </div>
                </div>
                <div className="activity-log-device-meta">
                  <span>
                    <DeviceIcon
                      deviceType={selectedLog.request_metadata?.device_type}
                    />
                    {selectedLog.request_metadata?.device_type || 'Device unavailable'}
                  </span>
                  <span>
                    <Monitor size={17} />
                    {selectedLog.request_metadata?.operating_system ||
                      'Operating system unavailable'}
                  </span>
                  <span>
                    <Timer size={17} />
                    {formatDuration(selectedLog.duration_ms)}
                  </span>
                </div>
                {selectedLog.request_metadata?.user_agent && (
                  <details>
                    <summary>User agent</summary>
                    <code>{selectedLog.request_metadata.user_agent}</code>
                  </details>
                )}
              </div>

              <div className="activity-log-modal-time">
                <span>Complete recorded timestamp</span>
                <strong>{formatFullDate(selectedLog.created_at)}</strong>
              </div>
            </div>

            <footer className="activity-log-modal-footer">
              <button type="button" onClick={() => setSelectedLog(null)}>
                Close
              </button>
            </footer>
          </section>
        </div>
      )}
    </section>
  );
};

export default ActivityLogs;
