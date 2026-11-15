import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bell,
  CalendarDays,
  Check,
  CheckCheck,
  Clock3,
  CreditCard,
  Megaphone,
  RotateCcw,
  ShieldCheck,
  Ticket,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  deleteNotification,
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/api';
import '../styles/notifications.css';

const notificationPath = (notification, role) => {
  if (role === 'organizer') {
    if (notification.notification_type === 'EVENT_CREATED') {
      return '/admin/events';
    }
    if (notification.notification_type.includes('WAITLIST')) {
      return '/admin/waitlist';
    }
    return '/admin/participants';
  }
  if (notification.notification_type === 'EVENT_ANNOUNCEMENT') {
    return '/my-registration';
  }
  if (notification.event_id) {
    return `/events/${notification.event_id}/register`;
  }
  return '/my-registration';
};

const formatTimestamp = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

const getNotificationPresentation = (type = '') => {
  if (type.includes('WAITLIST')) {
    return { Icon: Users, label: 'Waitlist', tone: 'waitlist' };
  }
  if (type.includes('DEADLINE')) {
    return { Icon: Clock3, label: 'Deadline reminder', tone: 'deadline' };
  }
  if (type.includes('ATTENDANCE')) {
    return { Icon: ShieldCheck, label: 'Attendance', tone: 'attendance' };
  }
  if (type.includes('REFUND')) {
    return { Icon: RotateCcw, label: 'Refund', tone: 'refund' };
  }
  if (type.includes('PAYMENT')) {
    return { Icon: CreditCard, label: 'Payment', tone: 'payment' };
  }
  if (type.includes('CANCELLED')) {
    return { Icon: X, label: 'Cancellation', tone: 'cancelled' };
  }
  if (type.includes('REGISTRATION')) {
    return { Icon: Ticket, label: 'Registration', tone: 'registration' };
  }
  if (type.includes('EVENT_CREATED')) {
    return { Icon: CalendarDays, label: 'Event update', tone: 'event' };
  }
  if (type.includes('ANNOUNCEMENT')) {
    return { Icon: Megaphone, label: 'Organizer update', tone: 'event' };
  }
  return { Icon: Bell, label: 'Eventora update', tone: 'default' };
};

const NotificationCenter = ({ role, enabled = true }) => {
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const knownIdsRef = useRef(null);
  const toastTimerRef = useRef(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [error, setError] = useState('');

  const loadNotifications = useCallback(async () => {
    if (!enabled) return;
    try {
      const result = await getNotifications();
      const nextNotifications = result.notifications || [];
      if (knownIdsRef.current) {
        const newNotification = nextNotifications.find(
          (item) => !knownIdsRef.current.has(item.notification_id)
        );
        if (newNotification) {
          setToast(newNotification);
          if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
          toastTimerRef.current = setTimeout(() => setToast(null), 6500);
        }
      }
      knownIdsRef.current = new Set(
        nextNotifications.map((item) => item.notification_id)
      );
      setNotifications(nextNotifications);
      setUnreadCount(result.unread_count || 0);
      setError('');
    } catch (loadError) {
      setError(loadError.message);
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return undefined;
    loadNotifications();
    const intervalId = setInterval(loadNotifications, 30000);
    return () => clearInterval(intervalId);
  }, [enabled, loadNotifications]);

  useEffect(
    () => () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    },
    []
  );

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOnOutsideClick = (event) => {
      if (!containerRef.current?.contains(event.target)) setIsOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  const handleMarkRead = async (event, notification) => {
    event.stopPropagation();
    if (notification.is_read) return;
    try {
      await markNotificationRead(notification.notification_id);
      setNotifications((current) =>
        current.map((item) =>
          item.notification_id === notification.notification_id
            ? { ...item, is_read: true }
            : item
        )
      );
      setUnreadCount((count) => Math.max(0, count - 1));
      setError('');
    } catch (actionError) {
      setError(actionError.message);
    }
  };

  const handleDelete = async (event, notification) => {
    event.stopPropagation();
    try {
      await deleteNotification(notification.notification_id);
      setNotifications((current) =>
        current.filter(
          (item) => item.notification_id !== notification.notification_id
        )
      );
      if (!notification.is_read) {
        setUnreadCount((count) => Math.max(0, count - 1));
      }
      setError('');
    } catch (actionError) {
      setError(actionError.message);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications((current) =>
        current.map((item) => ({ ...item, is_read: true }))
      );
      setUnreadCount(0);
      setError('');
    } catch (actionError) {
      setError(actionError.message);
    }
  };

  const handleOpenNotification = async (notification) => {
    if (!notification.is_read) {
      try {
        await markNotificationRead(notification.notification_id);
        setNotifications((current) =>
          current.map((item) =>
            item.notification_id === notification.notification_id
              ? { ...item, is_read: true }
              : item
          )
        );
        setUnreadCount((count) => Math.max(0, count - 1));
      } catch (actionError) {
        setError(actionError.message);
        return;
      }
    }
    setIsOpen(false);
    navigate(notificationPath(notification, role));
  };

  const toastPresentation = toast
    ? getNotificationPresentation(toast.notification_type)
    : null;
  const ToastIcon = toastPresentation?.Icon || Bell;

  return (
    <div className="notification-center" ref={containerRef}>
      {toast && (
        <div
          className={`notification-toast notification-tone-${toastPresentation.tone}`}
          role="status"
        >
          <span className="notification-toast-icon">
            <ToastIcon size={19} />
          </span>
          <div className="notification-toast-copy">
            <span className="notification-toast-label">
              {toastPresentation.label}
            </span>
            <strong>{toast.title}</strong>
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
          >
            <X size={16} />
          </button>
        </div>
      )}

      <button
        type="button"
        className={`notification-trigger${
          unreadCount > 0 ? ' has-unread' : ''
        }`}
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={isOpen}
        onClick={() => {
          setIsOpen((open) => !open);
          if (!isOpen) loadNotifications();
        }}
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="notification-badge">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <section
          className="notification-popover"
          role="dialog"
          aria-label="Notifications"
        >
          <header className="notification-popover-header">
            <div>
              <h2>Notifications</h2>
              <span>{unreadCount} unread</span>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                className="notification-mark-all"
                onClick={handleMarkAllRead}
              >
                <CheckCheck size={15} />
                Mark all read
              </button>
            )}
          </header>

          {error && <p className="notification-error">{error}</p>}

          <div className="notification-list">
            {notifications.length === 0 && !error ? (
              <p className="notification-empty">You’re all caught up.</p>
            ) : (
              notifications.map((notification) => {
                const presentation = getNotificationPresentation(
                  notification.notification_type
                );
                const Icon = presentation.Icon;
                return (
                  <article
                    className={`notification-item notification-tone-${presentation.tone}${
                      notification.is_read ? '' : ' is-unread'
                    }`}
                    key={notification.notification_id}
                  >
                    <button
                      type="button"
                      className="notification-item-content"
                      onClick={() => handleOpenNotification(notification)}
                    >
                      <span className="notification-kind-icon">
                        <Icon size={17} />
                      </span>
                      <span className="notification-item-copy">
                        <span className="notification-item-meta">
                          <span className="notification-kind-label">
                            {presentation.label}
                          </span>
                          <time>{formatTimestamp(notification.created_at)}</time>
                        </span>
                        <span className="notification-item-title">
                          {!notification.is_read && (
                            <span className="notification-unread-dot" />
                          )}
                          {notification.title}
                        </span>
                        <span className="notification-item-message">
                          {notification.message}
                        </span>
                      </span>
                    </button>
                    <div className="notification-item-actions">
                      {!notification.is_read && (
                        <button
                          type="button"
                          aria-label="Mark as read"
                          title="Mark as read"
                          onClick={(event) =>
                            handleMarkRead(event, notification)
                          }
                        >
                          <Check size={16} />
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label="Delete notification"
                        title="Delete"
                        onClick={(event) => handleDelete(event, notification)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>
      )}
    </div>
  );
};

export default NotificationCenter;
