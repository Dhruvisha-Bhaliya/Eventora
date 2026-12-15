import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Search, Plus, Pencil, Trash2, Eye,
  ToggleLeft, ToggleRight, ArrowLeft,
} from 'lucide-react';
import '../../styles/admin/EventIcons.css';
import '../../styles/admin/ManageSpeaker.css';
import Event_speakerManagement from '../../pages/admin/event_speakerManagement';
import { showConfirmDialog, showErrorAlert, showSuccessToast } from '../../utils/alerts';
import { deleteSpeaker } from '../../services/api';

const API_BASE_URL = 'http://127.0.0.1:8000';
const DEFAULT_AVATAR = 'https://via.placeholder.com/150?text=No+Image';

export const getAdminSpeakers = async () => {
  let token =
    localStorage.getItem('token') ||
    sessionStorage.getItem('token') ||
    localStorage.getItem('access_token') ||
    sessionStorage.getItem('access_token');

  if (!token) {
    throw new Error('No token found in storage.');
  }

  token = token.replace(/^"(.*)"$/, '$1').trim();

  const response = await axios.get(`${API_BASE_URL}/api/admin/speakers?include_inactive=true`, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  return response.data;
};

const ManageSpeakers = ({ onEditClick }) => {
  const [speakers, setSpeakers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // View switcher: 'list', 'create', 'edit', 'view'
  const [currentView, setCurrentView] = useState('list');
  const [selectedSpeakerId, setSelectedSpeakerId] = useState(null);
  const [selectedSpeaker, setSelectedSpeaker] = useState(null);

  const fetchSpeakers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAdminSpeakers();
      setSpeakers(data);
    } catch (err) {
      console.error('Failed to fetch speakers from backend database:', err);
      setError(
        err.response?.data?.detail || 'Failed to load speakers from the database.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSpeakers();
  }, []);

  const handleDelete = async (speakerId) => {
    const confirmed = await showConfirmDialog({
      title: 'Delete speaker?',
      text: 'This speaker will be permanently deleted.',
      confirmButtonText: 'Delete',
    });
    if (!confirmed) return;

    try {
      await deleteSpeaker(speakerId);
      
      // Remove deleted speaker from local state list instantly
      setSpeakers((prev) => prev.filter((s) => s.speaker_id !== speakerId));

      if (currentView === 'view') {
        setCurrentView('list');
        setSelectedSpeaker(null);
      }
      await showSuccessToast('Speaker deleted successfully!');
    } catch (err) {
      console.error('Delete speaker error:', err);
      const errorMsg =
        err.response?.data?.detail ||
        'Failed to delete speaker. Please try again.';
      await showErrorAlert('Delete failed', errorMsg);
    }
  };

  const handleToggleStatus = async (speaker) => {
    try {
      let token =
        localStorage.getItem('token') ||
        sessionStorage.getItem('token') ||
        localStorage.getItem('access_token') ||
        sessionStorage.getItem('access_token');

      if (token) token = token.replace(/^"(.*)"$/, '$1').trim();

      const nextStatus = !speaker.is_active;

      await axios.put(
        `${API_BASE_URL}/api/admin/speakers/${speaker.speaker_id}`,
        { is_active: nextStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      setSpeakers((prev) =>
        prev.map((s) =>
          s.speaker_id === speaker.speaker_id ? { ...s, is_active: nextStatus } : s
        )
      );

      if (selectedSpeaker && selectedSpeaker.speaker_id === speaker.speaker_id) {
        setSelectedSpeaker((prev) => ({ ...prev, is_active: nextStatus }));
      }
      await showSuccessToast(`Speaker ${nextStatus ? 'activated' : 'deactivated'} successfully!`);
    } catch (err) {
      await showErrorAlert(
        'Status update failed',
        err.response?.data?.detail || 'Failed to update speaker status.'
      );
    }
  };

  const handleStartEdit = (speakerId) => {
    if (onEditClick) {
      onEditClick(speakerId);
    } else {
      setSelectedSpeakerId(speakerId);
      setCurrentView('edit');
    }
  };

  const handleViewSpeaker = (speaker) => {
    setSelectedSpeaker(speaker);
    setCurrentView('view');
  };

  const handleSpeakerSaved = () => {
    setSelectedSpeakerId(null);
    setCurrentView('list');
    fetchSpeakers();
  };

  // Filter speakers based on search query and status filter
  const filteredSpeakers = speakers.filter((speaker) => {
    const matchesSearch =
      speaker.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      speaker.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      speaker.company_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      speaker.job_title?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      selectedStatus === 'All' ||
      (selectedStatus === 'Active' && speaker.is_active) ||
      (selectedStatus === 'Inactive' && !speaker.is_active);

    return matchesSearch && matchesStatus;
  });

  // Render Create or Edit Form View
  if (currentView === 'create' || currentView === 'edit') {
    return (
      <Event_speakerManagement
        speakerId={currentView === 'edit' ? selectedSpeakerId : null}
        onSuccess={handleSpeakerSaved}
        onCancel={() => {
          setCurrentView('list');
          setSelectedSpeakerId(null);
        }}
      />
    );
  }

  // Render View Details Page
  if (currentView === 'view' && selectedSpeaker) {
    return (
      <div className="manage-events-container">
        <div className="view-page-navigation">
          <button
            className="btn-back"
            onClick={() => {
              setCurrentView('list');
              setSelectedSpeaker(null);
            }}
          >
            <ArrowLeft size={16} style={{ display: 'inline', marginRight: '6px' }} /> Back to Speakers
          </button>
        </div>

        <div className="manage-events-card details-view-card">
          <div className="view-header-bar">
            <div>
              <h2 className="manage-events-title">{selectedSpeaker.full_name}</h2>
              <p className="manage-events-subtitle">
                {selectedSpeaker.job_title || 'Speaker'} {selectedSpeaker.company_name ? `@ ${selectedSpeaker.company_name}` : ''}
              </p>
            </div>
            <span className={`status-badge ${selectedSpeaker.is_active ? 'published' : 'draft'}`}>
              {selectedSpeaker.is_active ? 'Active' : 'Inactive'}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', marginBottom: '2rem' }}>
            <img
              src={selectedSpeaker.profile_image_url || DEFAULT_AVATAR}
              alt={selectedSpeaker.full_name}
              style={{ width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #e5e7eb' }}
            />
            <div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: '#111827' }}>Biography</h3>
              <p className="details-description" style={{ margin: 0 }}>
                {selectedSpeaker.bio || 'No biography provided.'}
              </p>
            </div>
          </div>

          <div className="details-grid">
            <div className="details-item">
              <span className="details-label">Email Address</span>
              <span className="details-value">{selectedSpeaker.email || 'N/A'}</span>
            </div>
            <div className="details-item">
              <span className="details-label">Phone Number</span>
              <span className="details-value">{selectedSpeaker.phone || 'N/A'}</span>
            </div>
            <div className="details-item">
              <span className="details-label">Expertise</span>
              <span className="details-value">{selectedSpeaker.expertise || 'General'}</span>
            </div>
            <div className="details-item">
              <span className="details-label">LinkedIn Profile</span>
              <span className="details-value">
                {selectedSpeaker.linkedin_url ? (
                  <a href={selectedSpeaker.linkedin_url} target="_blank" rel="noreferrer" style={{ color: '#2563eb' }}>
                    View Profile
                  </a>
                ) : 'N/A'}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
            <button
              className="create-event-btn"
              onClick={() => handleStartEdit(selectedSpeaker.speaker_id)}
            >
              <Pencil size={16} /> Edit Speaker
            </button>
            <button
              className="btn-back"
              style={{ backgroundColor: '#fef2f2', color: '#dc2626', borderColor: '#fecaca' }}
              onClick={() => handleDelete(selectedSpeaker.speaker_id)}
            >
              <Trash2 size={16} style={{ display: 'inline', marginRight: '4px' }} /> Delete
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="manage-events-container">
      {/* Top Header */}
      <div className="manage-events-header">
        <div>
          <h2>Manage Speakers</h2>
          <p>Create and manage all your event speakers</p>
        </div>
        <button
          className="create-event-btn"
          onClick={() => {
            setSelectedSpeakerId(null);
            setCurrentView('create');
          }}
        >
          <Plus size={18} /> Create New Speaker
        </button>
      </div>

      {/* Filters Bar */}
      <div className="filters-bar">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search speakers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-dropdowns">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="filter-select"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Error Banner */}
      {error && <div className="error-banner">{error}</div>}

      {/* Content Table / List */}
      {loading ? (
        <div className="loading-state">Loading speakers...</div>
      ) : filteredSpeakers.length === 0 ? (
        <div className="empty-state">No speakers found.</div>
      ) : (
        <div className="events-table-wrapper">
          <table className="events-table">
            <thead>
              <tr>
                <th>Speaker</th>
                <th>Job Title & Company</th>
                <th>Expertise</th>
                <th>Status</th>
                <th className="actions-header">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSpeakers.map((speaker) => (
                <tr key={speaker.speaker_id}>
                  {/* Speaker Name & Avatar */}
                  <td>
                    <div className="event-info-cell">
                      <img
                        src={speaker.profile_image_url || DEFAULT_AVATAR}
                        alt={speaker.full_name}
                        className="event-thumbnail"
                        style={{ borderRadius: '50%' }}
                      />
                      <div>
                        <span className="event-title-text">{speaker.full_name}</span>
                        <span className="event-subtitle-text">{speaker.email || 'No email'}</span>
                      </div>
                    </div>
                  </td>

                  {/* Job Title & Company */}
                  <td>
                    <div className="category-cell">
                      <span>{speaker.job_title || 'N/A'}</span>
                      {speaker.company_name && (
                        <span className="text-muted" style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                          @ {speaker.company_name}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Expertise */}
                  <td>
                    <span className="category-badge">
                      {speaker.expertise || 'General'}
                    </span>
                  </td>

                  {/* Status Badge */}
                  <td>
                    <span
                      className={`status-badge ${
                        speaker.is_active ? 'published' : 'draft'
                      }`}
                    >
                      {speaker.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>

                  {/* Action Buttons */}
                  <td>
                    <div className="action-buttons">
                      <button
                        title="Toggle Status"
                        className="action-btn toggle-btn"
                        onClick={() => handleToggleStatus(speaker)}
                      >
                        {speaker.is_active ? <ToggleRight size={20} color="#10b981" /> : <ToggleLeft size={20} color="#9ca3af" />}
                      </button>
                       <button
                        title="View Details"
                        className="action-btn"
                        onClick={() => handleViewSpeaker(speaker)}
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        title="Edit Speaker"
                        className="action-btn edit-btn"
                        onClick={() => handleStartEdit(speaker.speaker_id)}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        title="Delete Speaker"
                        className="action-btn delete-btn"
                        onClick={() => handleDelete(speaker.speaker_id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ManageSpeakers;