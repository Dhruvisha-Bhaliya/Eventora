import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock3,
  History,
  Inbox,
  Mail,
  RefreshCw,
  Search,
} from 'lucide-react';

import Toast from '../../components/user/Toast';
import ContactHistoryModal from '../../components/admin/ContactHistoryModal';
import {
  getAdminContactMessages,
  updateAdminContactStatus,
} from '../../services/api';
import '../../styles/admin/ContactMessages.css';

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const STATUS_OPTIONS = [
  ['NEW', 'New'],
  ['IN_PROGRESS', 'In progress'],
  ['RESOLVED', 'Resolved'],
];

const ContactMessages = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [toast, setToast] = useState(null);
  const [historyOpen, setHistoryOpen] = useState(false);

  const loadMessages = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getAdminContactMessages();
      setMessages(Array.isArray(data) ? data : []);
    } catch (loadError) {
      setError(loadError.message || 'Failed to load contact messages.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const counts = useMemo(
    () => ({
      new: messages.filter((message) => message.status === 'NEW').length,
      active: messages.filter((message) => message.status === 'IN_PROGRESS').length,
      resolved: messages.filter((message) => message.status === 'RESOLVED').length,
    }),
    [messages]
  );

  const filteredMessages = useMemo(() => {
    const query = search.trim().toLowerCase();
    return messages.filter((message) => {
      const matchesStatus =
        statusFilter === 'ALL' || message.status === statusFilter;
      const matchesSearch =
        !query ||
        message.name?.toLowerCase().includes(query) ||
        message.email?.toLowerCase().includes(query) ||
        message.subject?.toLowerCase().includes(query) ||
        message.message?.toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [messages, search, statusFilter]);

  const visibleMessages = filteredMessages.slice(0, 3);

  const handleStatusChange = async (messageId, status) => {
    try {
      setUpdatingId(messageId);
      setError('');
      const response = await updateAdminContactStatus(messageId, status);
      setMessages((current) =>
        current.map((message) =>
          message.contact_message_id === messageId
            ? response.contact_message
            : message
        )
      );
      setToast({
        type: 'success',
        message: 'Contact message status updated.',
      });
    } catch (updateError) {
      setToast({
        type: 'error',
        message: updateError.message || 'Failed to update contact status.',
      });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <section className="contact-messages">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <header className="contact-messages__header">
        <div>
          <span className="contact-messages__eyebrow">SUPPORT OPERATIONS</span>
          <h1>Contact Messages</h1>
          <p>Review visitor enquiries and track their support status.</p>
        </div>
        <div className="contact-messages__actions">
          <button
            type="button"
            className="contact-messages__history"
            onClick={() => setHistoryOpen(true)}
            aria-label="View all contact messages"
          >
            <span><History size={18} /></span>
            <div>
              <strong>View all</strong>
              <small>{messages.length} messages</small>
            </div>
          </button>
          <button
            type="button"
            className="contact-messages__refresh"
            onClick={loadMessages}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? 'is-spinning' : ''} />
            Refresh
          </button>
        </div>
      </header>

      {error && (
        <p className="contact-messages__error" role="alert">
          {error}
        </p>
      )}

      <div className="contact-messages__stats">
        <article>
          <span className="contact-messages__stat-icon is-new"><Inbox size={18} /></span>
          <div><strong>{counts.new}</strong><span>New messages</span></div>
        </article>
        <article>
          <span className="contact-messages__stat-icon is-active"><Clock3 size={18} /></span>
          <div><strong>{counts.active}</strong><span>In progress</span></div>
        </article>
        <article>
          <span className="contact-messages__stat-icon is-resolved"><CheckCircle2 size={18} /></span>
          <div><strong>{counts.resolved}</strong><span>Resolved</span></div>
        </article>
      </div>

      <section className="contact-messages__panel">
        <div className="contact-messages__panel-heading">
          <div>
            <h2>Inbox</h2>
            <p>Messages are ordered by newest first.</p>
          </div>
          <span>Showing {visibleMessages.length} of {filteredMessages.length}</span>
        </div>

        <div className="contact-messages__filters">
          <label className="contact-messages__search">
            <Search size={17} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email, subject or message"
            />
          </label>
          <div className="contact-messages__tabs">
            {[
              ['ALL', 'All'],
              ['NEW', 'New'],
              ['IN_PROGRESS', 'In progress'],
              ['RESOLVED', 'Resolved'],
            ].map(([value, label]) => (
              <button
                type="button"
                key={value}
                className={statusFilter === value ? 'is-active' : ''}
                onClick={() => setStatusFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="contact-messages__empty">
            <RefreshCw size={22} className="is-spinning" />
            Loading contact messages…
          </div>
        ) : filteredMessages.length === 0 ? (
          <div className="contact-messages__empty">
            <Mail size={24} />
            <strong>No contact messages found</strong>
            <span>New submissions from the user Contact page will appear here.</span>
          </div>
        ) : (
          <div className="contact-messages__wall">
            {visibleMessages.map((message) => (
              <article
                className="contact-messages__card"
                key={message.contact_message_id}
              >
                <div className="contact-messages__card-header">
                  <div className="contact-messages__sender">
                    <span className="contact-messages__avatar">
                      {message.name
                        .split(/\s+/)
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((part) => part[0])
                        .join('')
                        .toUpperCase()}
                    </span>
                    <div>
                      <h3>{message.name}</h3>
                      <a href={`mailto:${message.email}`}>{message.email}</a>
                    </div>
                  </div>
                  <span className={`contact-messages__status is-${message.status.toLowerCase()}`}>
                    {message.status.replace('_', ' ')}
                  </span>
                </div>

                <div className="contact-messages__subject">
                  <span>Subject</span>
                  <h4>{message.subject}</h4>
                </div>

                <div className="contact-messages__message">
                  <span>Message</span>
                  <p>{message.message}</p>
                </div>

                <footer>
                  <div className="contact-messages__meta">
                    <span>Reference #{message.contact_message_id}</span>
                    <span>{formatDate(message.created_at)}</span>
                  </div>
                  <label>
                    <span>Status</span>
                    <select
                      value={message.status}
                      disabled={updatingId === message.contact_message_id}
                      onChange={(event) =>
                        handleStatusChange(
                          message.contact_message_id,
                          event.target.value
                        )
                      }
                    >
                      {STATUS_OPTIONS.map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </label>
                </footer>
              </article>
            ))}
          </div>
        )}
      </section>

      {historyOpen && (
        <ContactHistoryModal
          messages={messages}
          onClose={() => setHistoryOpen(false)}
        />
      )}
    </section>
  );
};

export default ContactMessages;
