import React, { useEffect, useState, useRef } from 'react';
import { getCurrentUser, uploadProfileImage } from '../../services/api';
import '../../styles/admin/AdminProfile.css'; // Ensure path points to your CSS file

const Profile = () => {
  const [user, setUser] = useState({
    fullName: '',
    email: '',
    phone: '',
    role: '',
    avatarUrl: '',
  });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setIsLoading(true);
        setError('');

        const data = await getCurrentUser();

        setUser({
          fullName: data.full_name || '',
          email: data.email || '',
          phone: data.phone || '',
          role: data.role || '',
          avatarUrl: data.profile_image_url
            ? `http://127.0.0.1:8000${data.profile_image_url}`
            : '',
        });

      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, []);

  const handleImageChange = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    try {
      setError('');
      const imageUrl = URL.createObjectURL(file);

      setUser((prev) => ({
        ...prev,
        avatarUrl: imageUrl,
      }));

      const updatedUser = await uploadProfileImage(file);

      const fullImageUrl = updatedUser.profile_image_url
        ? `http://127.0.0.1:8000${updatedUser.profile_image_url}`
        : '';

      setUser((prev) => ({
        ...prev,
        avatarUrl: fullImageUrl,
      }));

    } catch (err) {
      setError(err.message);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setUser((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = () => {
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <div className="profile-status-card">
        <p className="profile-info-text">Loading profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-status-card">
        <div className="profile-error-box">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">

      {/* Page Header */}
      <div className="profile-page-header">
        <div>
          <h1 className="profile-page-title">
            Admin Profile
          </h1>
          <p className="profile-page-subtitle">
            Manage your organizer account information.
          </p>
        </div>
      </div>

      {/* Profile Card */}
      <div className="profile-card">

        {/* Profile Header */}
        <div className="profile-header-section">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>

            {/* Avatar */}
            <div className="profile-avatar-wrapper">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.fullName}
                  className="profile-avatar-img"
                />
              ) : (
                <div className="profile-avatar-placeholder">
                  {user.fullName
                    ? user.fullName.charAt(0).toUpperCase()
                    : 'A'}
                </div>
              )}

              {/* Camera button */}
              <button
                type="button"
                onClick={() => fileInputRef.current.click()}
                className="profile-camera-btn"
                title="Change Photo"
              >
                📷
              </button>

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageChange}
                accept="image/jpeg,image/png,image/webp"
                className="file-input-hidden"
              />
            </div>

            {/* Identity */}
            <div className="profile-identity-info">
              <h2 className="profile-user-name">
                {user.fullName}
              </h2>
              <p className="profile-user-email">
                {user.email}
              </p>
              <span className="profile-role-badge">
                ORGANIZER
              </span>
            </div>

          </div>

          {/* Edit Button */}
          <button
            onClick={() =>
              isEditing
                ? handleSave()
                : setIsEditing(true)
            }
            className="profile-btn-primary"
          >
            {isEditing ? 'Save Profile' : 'Edit Profile'}
          </button>
        </div>

        {/* Profile Information */}
        <div className="profile-body-section">
          <h3 className="profile-section-title">
            Personal Information
          </h3>

          <div className="profile-info-grid">

            {/* Full Name */}
            <div className="profile-field-group">
              <label className="profile-label">
                Full Name
              </label>

              {isEditing ? (
                <input
                  type="text"
                  name="fullName"
                  value={user.fullName}
                  onChange={handleInputChange}
                  className="profile-input"
                />
              ) : (
                <div className="profile-read-only-field">
                  {user.fullName}
                </div>
              )}
            </div>

            {/* Email */}
            <div className="profile-field-group">
              <label className="profile-label">
                Email
              </label>
              <div className="profile-read-only-field">
                {user.email}
              </div>
            </div>

            {/* Phone */}
            <div className="profile-field-group">
              <label className="profile-label">
                Phone
              </label>

              {isEditing ? (
                <input
                  type="text"
                  name="phone"
                  value={user.phone}
                  onChange={handleInputChange}
                  placeholder="Enter phone number"
                  className="profile-input"
                />
              ) : (
                <div className="profile-read-only-field">
                  {user.phone || 'Not provided'}
                </div>
              )}
            </div>

            {/* Role */}
            <div className="profile-field-group">
              <label className="profile-label">
                Role
              </label>
              <div className="profile-read-only-field">
                {user.role || 'Organizer'}
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Organizer Account Box */}
      <div className="profile-card" style={{ padding: '1.5rem' }}>
        <h3 className="profile-section-title" style={{ marginBottom: '0.5rem' }}>
          Organizer Account
        </h3>
        <p className="profile-info-text">
          You are logged in as an Eventora Organizer. Organizers have
          access to event management, participants, attendance,
          notifications, and reports.
        </p>
      </div>

    </div>
  );
};

export default Profile;