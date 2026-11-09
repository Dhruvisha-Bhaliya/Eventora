import React, { useEffect, useState, useRef } from 'react';
import MainLayout from '../../layouts/user/MainLayout';
import {
  getCurrentUser,
  uploadProfileImage,
} from '../../services/api';

import {
  Camera,
  Pencil,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  CalendarDays,
  ArrowRight,
  UserRound,
  Settings,
} from 'lucide-react';

import '../../styles/user/ProfilePage.css';

const API_BASE_URL = 'http://127.0.0.1:8000';

const ProfilePage = () => {
    
  // Logged-in user information
  const [user, setUser] = useState({
    fullName: '',
    email: '',
    phone: '',
    role: '',
    location: '',
    avatarUrl: '',
  });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const fileInputRef = useRef(null);

  // --------------------------------------------------
  // Fetch logged-in user
  // --------------------------------------------------

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setIsLoading(true);
        setError('');

        const data = await getCurrentUser();

        const imageUrl = data.profile_image_url
          ? data.profile_image_url.startsWith('http')
            ? data.profile_image_url
            : `${API_BASE_URL}${data.profile_image_url}`
          : '';

        setUser({
          fullName: data.full_name || '',
          email: data.email || '',
          phone: data.phone || '',
          role: data.role || '',
          location: '',
          avatarUrl: imageUrl,
        });

      } catch (err) {
        setError(
          err.message || 'Failed to load profile.'
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, []);

  // --------------------------------------------------
  // Profile image upload
  // --------------------------------------------------

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    // Basic validation
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Profile image must be smaller than 5 MB.');
      return;
    }

    try {
      setError('');
      setIsUploading(true);

      // Show image immediately
      const previewUrl = URL.createObjectURL(file);

      setUser((prev) => ({
        ...prev,
        avatarUrl: previewUrl,
      }));

      // Upload
      const updatedUser =
        await uploadProfileImage(file);

      const fullImageUrl =
        updatedUser.profile_image_url
          ? updatedUser.profile_image_url.startsWith(
              'http'
            )
            ? updatedUser.profile_image_url
            : `${API_BASE_URL}${updatedUser.profile_image_url}`
          : '';

      setUser((prev) => ({
        ...prev,
        avatarUrl: fullImageUrl,
      }));
    } catch (err) {
      setError(
        err.message || 'Failed to upload profile image.'
      );
    } finally {
      setIsUploading(false);

      // Allow selecting same image again
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // --------------------------------------------------
  // Input changes
  // --------------------------------------------------

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setUser((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // --------------------------------------------------
  // Save profile
  // --------------------------------------------------

  const handleSave = () => {
    setIsEditing(false);

    // Add profile update API here later
  };

  // --------------------------------------------------
  // Initial
  // --------------------------------------------------

  const getInitial = () => {
    if (!user.fullName) {
      return 'U';
    }

    return user.fullName
      .trim()
      .charAt(0)
      .toUpperCase();
  };

  // --------------------------------------------------
  // Loading
  // --------------------------------------------------

  if (isLoading) {
    return (
      <MainLayout>
        <div className="profile-page-wrapper">
          <div className="profile-page-container">
            <div className="profile-loading-card">
              <div className="profile-loading-avatar" />

              <div className="profile-loading-lines">
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  // --------------------------------------------------
  // Error
  // --------------------------------------------------

  if (error && !user.fullName) {
    return (
      <MainLayout>
        <div className="profile-page-wrapper">
          <div className="profile-page-container">
            <div className="profile-error-card">
              <div className="profile-error-icon">
                !
              </div>

              <h3>Unable to load profile</h3>

              <p>{error}</p>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>

      <div className="profile-page-wrapper">

        <div className="profile-page-container">

          {/* =========================================
              PAGE HEADER
          ========================================== */}

          <div className="profile-header">
            <div>
              <div className="profile-header-title">
                <div className="profile-header-icon">
                  <UserRound size={20} />
                </div>

                <div>
                  <h2>My Profile</h2>

                  <p>
                    Manage your personal information
                    and account details.
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              className="profile-settings-btn"
              aria-label="Profile settings"
            >
              <Settings size={18} />
            </button>

          </div>

          {/* =========================================
              ERROR MESSAGE
          ========================================== */}

          {error && (
            <div className="profile-inline-error">
              {error}
            </div>
          )}

          {/* =========================================
              MAIN PROFILE CARD
          ========================================== */}

          <div className="profile-card">

            {/* Profile Hero */}

            <div className="profile-hero">

              <div className="profile-avatar-wrapper">

                <div className="profile-avatar-container">

                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={
                        user.fullName ||
                        'Profile'
                      }
                      className="profile-avatar-img"
                    />
                  ) : (
                    <div className="profile-avatar-placeholder">
                      {getInitial()}
                    </div>
                  )}

                  {isUploading && (
                    <div className="profile-avatar-loading">
                      <span />
                    </div>
                  )}

                  <button
                    type="button"
                    className="change-photo-btn"
                    onClick={() =>
                      fileInputRef.current?.click()
                    }
                    disabled={isUploading}
                    title="Change profile photo"
                  >
                    <Camera size={14} />
                  </button>

                  <input

                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    onChange={handleImageChange}
                    hidden
                  />

                </div>

              </div>

              {/* Identity */}

              <div className="profile-identity">

                <h3>
                  {user.fullName ||
                    'User'}
                </h3>

                <div className="profile-email">
                  <Mail size={14} />

                  <span>
                    {user.email ||
                      'Email not available'}
                  </span>
                </div>

                <div className="profile-role-row">

                  <span className="profile-role-badge">
                    <ShieldCheck size={13} />

                    {user.role
                      ? user.role
                          .toLowerCase()
                          .replace(
                            /^\w/,
                            (c) =>
                              c.toUpperCase()
                          )
                      : 'User'}
                  </span>

                  <span className="profile-active-badge">
                    Active
                  </span>

                </div>

              </div>

              {/* Edit button */}

              <button
                type="button"
                className="edit-profile-btn"
                onClick={() =>
                  isEditing
                    ? handleSave()
                    : setIsEditing(true)
                }
              >
                {isEditing ? (
                  <>
                    <ShieldCheck size={16} />
                    Save Profile
                  </>
                ) : (
                  <>
                    <Pencil size={16} />
                    Edit Profile
                  </>
                )}
              </button>

            </div>

            {/* =====================================
                INFORMATION
            ====================================== */}

            <div className="profile-section">

              <div className="profile-section-heading">
                <div>
                  <h3>Personal Information</h3>

                  <p>
                    Your basic account information.
                  </p>
                </div>
              </div>

              <div className="profile-fields-grid">

                {/* Full Name */}

                <div className="profile-field">

                  <div className="profile-field-icon">
                    <UserRound size={16} />
                  </div>

                  <div className="profile-field-content">

                    <label>
                      Full Name
                    </label>

                    {isEditing ? (
                      <input
                        type="text"
                        name="fullName"
                        value={user.fullName}
                        onChange={
                          handleInputChange
                        }
                        placeholder="Enter your full name"
                      />
                    ) : (
                      <div className="profile-field-value">
                        {user.fullName ||
                          'Not provided'}
                      </div>
                    )}

                  </div>

                </div>

                {/* Email */}

                <div className="profile-field">

                  <div className="profile-field-icon">
                    <Mail size={16} />
                  </div>

                  <div className="profile-field-content">

                    <label>
                      Email Address
                    </label>

                    {isEditing ? (
                      <input
                        type="email"
                        name="email"
                        value={user.email}
                        onChange={
                          handleInputChange
                        }
                        placeholder="Enter your email"
                      />
                    ) : (
                      <div className="profile-field-value">
                        {user.email ||
                          'Not provided'}
                      </div>
                    )}

                  </div>

                </div>

                {/* Phone */}

                <div className="profile-field">

                  <div className="profile-field-icon">
                    <Phone size={16} />
                  </div>

                  <div className="profile-field-content">

                    <label>
                      Phone Number
                    </label>

                    {isEditing ? (
                      <input
                        type="text"
                        name="phone"
                        value={user.phone}
                        onChange={
                          handleInputChange
                        }
                        placeholder="Enter your phone number"
                      />
                    ) : (
                      <div className="profile-field-value">
                        {user.phone ||
                          'Not provided'}
                      </div>
                    )}

                  </div>
                </div>

                {/* Location */}

                <div className="profile-field">

                  <div className="profile-field-icon">
                    <MapPin size={16} />
                  </div>

                  <div className="profile-field-content">

                    <label>
                      Location
                    </label>

                    {isEditing ? (
                      <input
                        type="text"
                        name="location"
                        value={user.location}
                        onChange={
                          handleInputChange
                        }
                        placeholder="Enter your location"
                      />
                    ) : (
                      <div className="profile-field-value">
                        {user.location ||
                          'Not provided'}
                      </div>
                    )}

                  </div>

                </div>

                {/* Role */}

                <div className="profile-field">

                  <div className="profile-field-icon">
                    <ShieldCheck size={16} />
                  </div>

                  <div className="profile-field-content">

                    <label>
                      Account Role
                    </label>

                    <div className="profile-field-value">
                      {user.role
                        ? user.role
                            .toLowerCase()
                            .replace(
                              /^\w/,
                              (c) =>
                                c.toUpperCase()
                            )
                        : 'Not provided'}
                    </div>

                  </div>

                </div>

              </div>

            </div>

          </div>

          {/* =========================================
              REGISTRATIONS
          ========================================== */}
         {/* Registrations Section */}
          <div className="registrations-section">

            <div className="registrations-header">

              <div className="registrations-title">

                <div className="registrations-title-icon">
                  <CalendarDays size={18} />
                </div>

                <div>
                  <h3>
                    My Registrations
                  </h3>

                  <p>
                    Events you have registered for.
                  </p>
                </div>

              </div>

              <button
                type="button"
                className="view-all-btn"
              >
                View All
                <ArrowRight size={15} />
              </button>

            </div>

            <div className="registrations-empty">

              <div className="registrations-empty-icon">
                <CalendarDays size={25} />
              </div>

              <h4>
                No registrations to display
              </h4>

              <p>
                Your registered events will
                appear here.
              </p>

            </div>

          </div>

        </div>

      </div>

    </MainLayout>
  );
};


export default ProfilePage;
