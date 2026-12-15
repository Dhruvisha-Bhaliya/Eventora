import { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  CalendarDays,
  Hash,
  Mail,
  MessageSquareText,
  Search,
  UserRound,
  X,
} from 'lucide-react';

import '../../styles/admin/ContactHistoryModal.css';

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

const getInitials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'C';

const ContactHistoryModal = ({ messages, onClose }) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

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

  return (
    <div
      className="contact-history-modal__overlay"
      role="presentation"
      onMouseDown={onClose}
    >
      <section
        className="contact-history-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-history-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="contact-history-modal__header">
          <div>
            <span><Archive size={18} /> Message archive</span>
            <h2 id="contact-history-title">All contact messages</h2>
            <p>View every message submitted through the Contact Us page.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close contact history">
            <X size={20} />
          </button>
        </header>

        <div className="contact-history-modal__filters">
          <label>
            <Search size={17} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search contact messages..."
            />
          </label>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter contact messages by status"
          >
            <option value="ALL">All statuses</option>
            <option value="NEW">New</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>

        <div className="contact-history-modal__content">
          {filteredMessages.length === 0 ? (
            <p className="contact-history-modal__empty">No contact messages found.</p>
          ) : (
            filteredMessages.map((message) => (
              <article
                className="contact-history-modal__card"
                key={message.contact_message_id}
              >
                <header className="contact-history-modal__card-header">
                  <div className="contact-history-modal__identity">
                    <span className="contact-history-modal__avatar">
                      {getInitials(message.name)}
                    </span>
                    <div>
                      <h3>{message.name || 'Unknown user'}</h3>
                      <a href={`mailto:${message.email}`}>
                        <Mail size={14} />
                        {message.email}
                      </a>
                    </div>
                  </div>
                  <span
                    className={`contact-history-modal__status is-${message.status.toLowerCase()}`}
                  >
                    {message.status.replace('_', ' ')}
                  </span>
                </header>

                <div className="contact-history-modal__details">
                  <div>
                    <span><Hash size={14} /> Reference</span>
                    <strong>#{message.contact_message_id}</strong>
                  </div>
                  <div>
                    <span><CalendarDays size={14} /> Submitted</span>
                    <strong>{formatDate(message.created_at)}</strong>
                  </div>
                  <div>
                    <span><UserRound size={14} /> Sender</span>
                    <strong>{message.name || 'Unknown user'}</strong>
                  </div>
                </div>

                <div className="contact-history-modal__subject">
                  <span><MessageSquareText size={15} /> Subject</span>
                  <h4>{message.subject}</h4>
                </div>

                <div className="contact-history-modal__message-block">
                  <span>Message</span>
                  <p>{message.message}</p>
                </div>

                <footer className="contact-history-modal__card-footer">
                  <span>Reference #{message.contact_message_id}</span>
                  <span>{formatDate(message.created_at)}</span>
                </footer>
              </article>
            ))
          )}
        </div>

        <footer className="contact-history-modal__footer">
          Showing {filteredMessages.length} of {messages.length} messages
        </footer>
      </section>
    </div>
  );
};

export default ContactHistoryModal;
