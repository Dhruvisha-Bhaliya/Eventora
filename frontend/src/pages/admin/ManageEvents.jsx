import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Search, Plus, ArrowLeft, Pencil, Trash2, Eye, Tag,
  ToggleLeft, ToggleRight,
} from 'lucide-react';
import '../../styles/admin/EventIcons.css';
import CreateEvent from './CreateEvent'; // Adjust path if necessary
import EditEvent from './EditEvent';    // Adjust path to your EditEvent file
import '../../styles/admin/ManageEvents.css';
import { deleteEvent, updateEventStatus } from './../../services/api';
import { showConfirmDialog, showErrorAlert, showSuccessToast } from '../../utils/alerts';

const API_BASE_URL = 'http://127.0.0.1:8000';
const DEFAULT_BANNER = 'https://via.placeholder.com/1200x400?text=No+Event+Banner+Available';

export const getAdminEvents = async () => {
  let token =
    localStorage.getItem('token') ||
    sessionStorage.getItem('token') ||
    localStorage.getItem('access_token') ||
    sessionStorage.getItem('access_token');

  if (!token) {
    throw new Error('No token found in storage.');
  }

  token = token.replace(/^"(.*)"$/, '$1').trim();

  const response = await axios.get(`${API_BASE_URL}/api/admin/events`, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  return response.data;
};

const ManageEvents = ({ onEditClick }) => {
  const [events, setEvents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // In-page view state switcher: 'list', 'create', 'view', or 'edit'
  const [currentView, setCurrentView] = useState('list');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [editingEventId, setEditingEventId] = useState(null);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAdminEvents();
      setEvents(data);
    } catch (err) {
      console.error('Failed to fetch events from backend database:', err);
      setError(
        err.response?.data?.detail || 'Failed to load events from the database.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleDelete = async (eventId) => {
    const confirmed = await showConfirmDialog({
      title: 'Delete event?',
      text: 'This event will be permanently deleted.',
      confirmButtonText: 'Delete',
    });
    if (!confirmed) return;

    try {
      await deleteEvent(eventId);
      setEvents((prevEvents) => prevEvents.filter((evt) => evt.event_id !== eventId));
      if (currentView === 'view' || currentView === 'edit') {
        setCurrentView('list');
      }
      await showSuccessToast('Event deleted successfully!');
    } catch (err) {
      await showErrorAlert('Delete failed', err.response?.data?.detail || 'Failed to delete event.');
    }
  };

  const handleEventCreated = () => {
    setCurrentView('list');
    fetchEvents();
  };

  // Triggered when edit action is invoked
  const handleStartEdit = (eventId) => {
    if (onEditClick) {
      // If parent component provided an external handler, use it
      onEditClick(eventId);
    } else {
      // Internal state toggle to inline edit mode
      setEditingEventId(eventId);
      setCurrentView('edit');
    }
  };

  const handleEventUpdated = () => {
    setEditingEventId(null);
    setCurrentView('list');
    fetchEvents();
  };

  const handleToggleStatus = async (evt) => {
    const current = evt.status?.toUpperCase();
    if (current === 'CANCELLED') return;

    const nextStatus = current === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';

    try {
      await updateEventStatus(evt.event_id, nextStatus); 
      setEvents((prev) =>
        prev.map((e) =>
          e.event_id === evt.event_id ? { ...e, status: nextStatus } : e
        )
      );
      await showSuccessToast(`Event ${nextStatus === 'PUBLISHED' ? 'published' : 'saved as draft'} successfully!`);
    } catch (err) {
      await showErrorAlert('Status update failed', err.message || 'Failed to change event status.');
    }
  };

  const categoryOptions = Array.from(
    new Set(events.map((evt) => evt.category_name).filter(Boolean))
  );

  const filteredEvents = events.filter((evt) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      (evt.title && evt.title.toLowerCase().includes(query)) ||
      (evt.description && evt.description.toLowerCase().includes(query)) ||
      (evt.venue_name && evt.venue_name.toLowerCase().includes(query));

    const matchesCategory =
      selectedCategory === 'All' || evt.category_name === selectedCategory;

    const matchesStatus =
      selectedStatus === 'All' || evt.status?.toUpperCase() === selectedStatus.toUpperCase();

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getStatusBadge = (status) => {
    const normalized = status?.toUpperCase();
    switch (normalized) {
      case 'PUBLISHED':
        return (
          <span className="status-pill status-published">
            <span className="status-dot"></span> Published
          </span>
        );
      case 'DRAFT':
        return (
          <span className="status-pill status-draft">
            <span className="status-dot"></span> Draft
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="status-pill status-cancelled">
            <span className="status-dot"></span> Cancelled
          </span>
        );
      default:
        return <span className="status-pill status-draft">{status}</span>;
    }
  };

  const getCategoryBadgeClass = (categoryName) => {
    switch (categoryName) {
      case 'Wedding & Celebrations':
        return 'badge-wedding';
      case 'Technology':
        return 'badge-technology';
      case 'Business & Corporate':
        return 'badge-business';
      case 'Entertainment':
        return 'badge-entertainment';
      default:
        return 'badge-default';
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return { date: 'N/A', time: '' };
    const dateObj = new Date(isoString);
    const date = dateObj.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const time = dateObj.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    return { date, time };
  };


    const handleViewEvent = async (eventId) => {
        try {
            setLoading(true);
            setError(null);

            let token =
            localStorage.getItem('token') ||
            sessionStorage.getItem('token') ||
            localStorage.getItem('access_token') ||
            sessionStorage.getItem('access_token');

            if (!token) {
            throw new Error('Authentication token not found.');
            }

            token = token.replace(/^"(.*)"$/, '$1').trim();

            const response = await axios.get(
            `${API_BASE_URL}/api/admin/events/${eventId}`,
            {
                headers: {
                Authorization: `Bearer ${token}`,
                },
            }
            );

            setSelectedEvent(response.data);
            setCurrentView('view');
        } catch (err) {
            console.error('Failed to fetch event details:', err);

            setError(
            err.response?.data?.detail ||
            err.message ||
            'Failed to load event details.'
            );
        } finally {
            setLoading(false);
        }
    };

  const getBannerUrl = (event) => {
    const banner = event?.banner_url || event?.image_url || event?.banner || event?.image;
    if (!banner) return DEFAULT_BANNER;
    if (banner.startsWith('http://') || banner.startsWith('https://')) return banner;
    return `${API_BASE_URL}${banner.startsWith('/') ? '' : '/'}${banner}`;
  };

  // RENDER 1: Create Event View
  if (currentView === 'create') {
    return (
      <div className="manage-events-container">
        <div className="view-page-navigation">
          <button className="btn-back ev-inline" onClick={() => setCurrentView('list')}>
            <ArrowLeft size={16} /> Back to Events List
          </button>
        </div>
        <CreateEvent onEventCreated={handleEventCreated} />
      </div>
    );
  }

  // RENDER 2: Edit Event View
  if (currentView === 'edit' && editingEventId) {
    return (
      <div className="manage-events-container">
        <div className="view-page-navigation" style={{ marginBottom: '1.5rem' }}>
          <button className="btn-back" onClick={() => setCurrentView('list')}>
            ← Back to Events List
          </button>
        </div>
        <EditEvent eventId={editingEventId} onEventUpdated={handleEventUpdated} />
      </div>
    );
  }

  // RENDER 3: Event Details View (Banner on Left, Title/Info on Right, plus Food Menu & Speakers)
  if (currentView === 'view' && selectedEvent) {
    const start = formatDate(selectedEvent.start_datetime);
    const end = formatDate(selectedEvent.end_datetime);

    return (
      <div className="manage-events-container">
        {/* Navigation Bar */}
        <div className="view-page-navigation" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <button className="btn-back" onClick={() => setCurrentView('list')}>
            ← Back to Events List
          </button>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              className="action-btn action-btn-edit"
              style={{ padding: '0.5rem 1rem', borderRadius: '6px', width: 'auto', height: 'auto' }}
              onClick={() => handleStartEdit(selectedEvent.event_id)}
            >
              ✏️ Edit
            </button>
            <button
              className="action-btn action-btn-delete"
              style={{ padding: '0.5rem 1rem', borderRadius: '6px', width: 'auto', height: 'auto' }}
              onClick={() => handleDelete(selectedEvent.event_id)}
            >
              🗑️ Delete
            </button>
          </div>
        </div>

        {/* Detailed Container Card */}
        <div className="manage-events-card details-view-card" style={{ padding: '2rem', overflow: 'hidden' }}>
          
          {/* Top Split Section: Left Banner Image, Right Event Title & Badges */}
          <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: '2rem', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid #e5e7eb', paddingBottom: '2rem' }}>
            
            {/* Left Side: Crisp Image Banner Container */}
            <div 
              style={{ 
                position: 'relative', 
                height: '240px', 
                width: '100%', 
                backgroundColor: '#111827', 
                borderRadius: '10px', 
                overflow: 'hidden',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                boxShadow: '0 4px 10px rgba(0,0,0,0.08)'
              }}
            >
              <img
                src={getBannerUrl(selectedEvent)}
                alt={selectedEvent.title}
                onError={(e) => {
                  e.target.src = DEFAULT_BANNER;
                }}
                style={{ 
                  width: '100%', 
                  height: '100%', 
                  objectFit: 'cover' 
                }}
              />
              <div style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', zIndex: 2 }}>
                {getStatusBadge(selectedEvent.status)}
              </div>
            </div>

            {/* Right Side: Title & Badges */}
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                <span className={`category-badge ${getCategoryBadgeClass(selectedEvent.category_name)}`}>
                  ● {selectedEvent.category_name || 'General'}
                </span>
                {selectedEvent.event_type && (
                  <span className="category-badge badge-default ev-inline">
                    <Tag size={13} /> {selectedEvent.event_type}
                  </span>
                )}
              </div>
              <h1 className="manage-events-title" style={{ fontSize: '2.25rem', margin: '0 0 1rem 0', lineHeight: '1.2' }}>
                {selectedEvent.title}
              </h1>
              <p style={{ color: '#6b7280', fontSize: '0.95rem', margin: 0, lineHeight: '1.5' }}>
                Review all schedule details, venue information, food menu, speakers, and registration metrics for this event below.
              </p>
            </div>
          </div>

          {/* Bottom Grid: Date, Location, Registration Details */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ background: '#f9fafb', padding: '1.25rem', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
              <h4 style={{ margin: '0 0 0.75rem 0', color: '#374151', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                📅 Date & Time
              </h4>
              <div style={{ fontSize: '0.9rem', color: '#4b5563', lineHeight: '1.6' }}>
                <p style={{ margin: '0 0 0.5rem 0' }}>
                  <strong>Start:</strong> {start.date} {start.time && `at ${start.time}`}
                </p>
                <p style={{ margin: 0 }}>
                  <strong>End:</strong> {end.date} {end.time && `at ${end.time}`}
                </p>
              </div>
            </div>

            <div style={{ background: '#f9fafb', padding: '1.25rem', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
              <h4 style={{ margin: '0 0 0.75rem 0', color: '#374151', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                📍 Location & Venue
              </h4>
              <div style={{ fontSize: '0.9rem', color: '#4b5563', lineHeight: '1.6' }}>
                <p style={{ margin: '0 0 0.5rem 0' }}>
                  <strong>Venue:</strong> {selectedEvent.venue_name || 'N/A'}
                </p>
                <p style={{ margin: 0 }}>
                  <strong>Address:</strong> {selectedEvent.address || 'N/A'}
                </p>
              </div>
            </div>

            <div style={{ background: '#f9fafb', padding: '1.25rem', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
              <h4 style={{ margin: '0 0 0.75rem 0', color: '#374151', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                🎟️ Registration Details
              </h4>
              <div style={{ fontSize: '0.9rem', color: '#4b5563', lineHeight: '1.6' }}>
                <p style={{ margin: '0 0 0.5rem 0' }}>
                  <strong>Capacity:</strong> {selectedEvent.capacity ? `${selectedEvent.capacity} seats` : 'N/A'}
                </p>
                <p style={{ margin: 0 }}>
                  <strong>Ticket Price:</strong>{' '}
                  {selectedEvent.is_paid
                    ? `${selectedEvent.currency || 'INR'} ${selectedEvent.price}`
                    : 'Free'}
                </p>
              </div>
            </div>
          </div>

          {/* Description Section */}
          <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '8px', border: '1px solid #e5e7eb', marginBottom: '1.5rem' }}>
            <h3 style={{ marginTop: 0, marginBottom: '0.75rem', fontSize: '1.1rem', color: '#111827' }}>
              Event Description
            </h3>
            <p style={{ color: '#4b5563', lineHeight: '1.7', margin: 0, whiteSpace: 'pre-line' }}>
              {selectedEvent.description || 'No description provided for this event.'}
            </p>
          </div>

          {/* FOOD MENU SECTION */}
          {/* <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '8px', border: '1px solid #e5e7eb', marginBottom: '1.5rem' }}>
            <h3 style={{ marginTop: 0, marginBottom: '1rem', fontSize: '1.1rem', color: '#111827', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              🍽️ Food Menu ({selectedEvent.food_menu?.length || 0})
            </h3>
            {Array.isArray(selectedEvent.food_menu) && selectedEvent.food_menu.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
                {selectedEvent.food_menu.map((food, index) => (
                  <div key={index} style={{ border: '1px solid #e5e7eb', borderRadius: '6px', padding: '1rem', backgroundColor: '#f9fafb' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                      <strong style={{ fontSize: '0.95rem', color: '#1f2937' }}>{food.item_name}</strong>
                      <span style={{ fontSize: '0.8rem', padding: '2px 6px', backgroundColor: '#e0f2fe', color: '#0369a1', borderRadius: '4px' }}>
                        {food.food_category}
                      </span>
                    </div>
                    {food.description && <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '0 0 0.5rem 0' }}>{food.description}</p>}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                      <span style={{ color: food.is_vegetarian ? '#059669' : '#dc2626', fontWeight: 500 }}>
                        {food.is_vegetarian ? '🟢 Vegetarian' : '🔴 Non-Vegetarian'}
                      </span>
                      <span style={{ fontWeight: 600, color: '#374151' }}>
                        {selectedEvent.currency || 'INR'} {food.price}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#6b7280', fontSize: '0.9rem', margin: 0 }}>No food items configured for this event.</p>
            )}
          </div> */}

          {/* SPEAKERS SECTION */}
          {/* <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
            <h3 style={{ marginTop: 0, marginBottom: '1rem', fontSize: '1.1rem', color: '#111827', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              🎙️ Assigned Speakers ({selectedEvent.speakers?.length || 0})
            </h3>
            {Array.isArray(selectedEvent.speakers) && selectedEvent.speakers.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                {selectedEvent.speakers.map((sp, index) => (
                  <div key={index} style={{ border: '1px solid #e5e7eb', borderRadius: '6px', padding: '1rem', backgroundColor: '#f9fafb', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    {sp.profile_image_url || sp.image_url ? (
                      <img 
                        src={sp.profile_image_url || sp.image_url} 
                        alt={sp.full_name || 'Speaker'} 
                        style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }} 
                      />
                    ) : (
                      <div style={{ width: '50px', height: '50px', borderRadius: '50%', backgroundColor: '#e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem' }}>
                        👤
                      </div>
                    )}
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ fontSize: '0.95rem', color: '#1f2937' }}>{sp.full_name || sp.speaker_name || `Speaker #${sp.speaker_id}`}</strong>
                        <span style={{ fontSize: '0.75rem', padding: '2px 6px', backgroundColor: '#d1fae5', color: '#065f46', borderRadius: '4px', fontWeight: 600 }}>
                          {sp.speaker_role}
                        </span>
                      </div>
                      
                        {sp.job_title && (
                        <p style={{ fontSize: '0.85rem', color: '#4b5563', margin: '2px 0' }}>
                            {sp.job_title} {sp.company_name ? `at ${sp.company_name}` : ''}
                        </p>
                        )}
                      <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Display Order: {sp.display_order || index + 1}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#6b7280', fontSize: '0.9rem', margin: 0 }}>No speakers assigned to this event.</p>
            )}
          </div> */}

        </div>
      </div>
    );
  }

  // RENDER 4: Main Events List View
  return (
    <div className="manage-events-container">
      <div className="manage-events-header">
        <div>
          <h1 className="manage-events-title">Manage Events</h1>
          <p className="manage-events-subtitle">Create and manage all your events</p>
        </div>
        <button className="btn-create-event ev-inline" onClick={() => setCurrentView('create')}>
          <Plus size={18} /> <span>Create New Event</span>
        </button>
      </div>

      <div className="manage-events-card">
        <div className="filters-bar">
          <div className="search-input-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="search-input"
              placeholder="Search events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="dropdown-filters">
            <div className="filter-group">
              <select
                className="filter-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="All">All Categories</option>
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <select
                className="filter-select"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="manage-events-card">
        <div className="table-container">
          <table className="events-table">
            <thead>
              <tr>
                <th className="sortable-th">Event ⇅</th>
                <th className="sortable-th">Category ⇅</th>
                <th className="sortable-th">Date ⇅</th>
                <th className="sortable-th">Status ⇅</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
                    Fetching database records...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: '#dc2626' }}>
                    {error}
                  </td>
                </tr>
              ) : filteredEvents.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
                    No events found.
                  </td>
                </tr>
              ) : (
                filteredEvents.map((evt) => {
                  const { date, time } = formatDate(evt.start_datetime);
                  return (
                    <tr key={evt.event_id}>
                      <td>
                        <div className="event-info-cell">
                          <img
                            src={getBannerUrl(evt)}
                            alt={evt.title}
                            className="event-thumbnail"
                            onError={(e) => {
                              e.target.src = DEFAULT_BANNER;
                            }}
                          />
                          <div className="event-details-text">
                            <h4 className="event-title">{evt.title}</h4>
                            <p className="event-description-snippet">{evt.description}</p>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className={`category-badge ${getCategoryBadgeClass(evt.category_name)}`}>
                          ● {evt.category_name || 'General'}
                        </span>
                      </td>

                      <td>
                        <div className="date-cell">
                          <span className="date-text">📅 {date}</span>
                          <span className="time-text">{time}</span>
                        </div>
                      </td>

                      <td>{getStatusBadge(evt.status)}</td>

                      <td>
                        <div className="action-buttons" style={{ justifyContent: 'center' }}>
                          <button
                            className={`action-btn ev-action-btn ${evt.status?.toUpperCase() === 'PUBLISHED' ? 'ev-toggle-on' : 'ev-toggle-off'}`}
                            title={
                              evt.status?.toUpperCase() === 'CANCELLED'
                                ? 'Cancelled event'
                                : evt.status?.toUpperCase() === 'PUBLISHED'
                                ? 'Published – click to move to Draft'
                                : 'Draft – click to Publish'
                            }
                            disabled={evt.status?.toUpperCase() === 'CANCELLED'}
                            onClick={() => handleToggleStatus(evt)}
                          >
                            {evt.status?.toUpperCase() === 'PUBLISHED'
                              ? <ToggleRight size={20} />
                              : <ToggleLeft size={20} />}
                          </button>

                          <button
                            className="action-btn action-btn-view ev-action-btn"
                            title="View Event"
                            onClick={() => {
                              setSelectedEvent(evt);
                              setCurrentView('view');
                            }}
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            className="action-btn action-btn-edit ev-action-btn"
                            title="Edit Event"
                            onClick={() => handleStartEdit(evt.event_id)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="action-btn action-btn-delete ev-action-btn"
                            title="Delete Event"
                            onClick={() => handleDelete(evt.event_id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="table-footer">
          <span className="footer-info-text">
            Showing 1 - {filteredEvents.length} of {events.length} events
          </span>
          <div className="pagination-controls">
            <button className="pagination-btn" disabled>&lt;</button>
            <button className="pagination-btn active">1</button>
            <button className="pagination-btn" disabled>&gt;</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManageEvents;