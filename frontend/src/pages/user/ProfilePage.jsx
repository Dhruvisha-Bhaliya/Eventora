import React, { useEffect, useState, useRef } from 'react';
import MainLayout from '../../layouts/user/MainLayout';
import { getCurrentUser, uploadProfileImage } from '../../services/api';
import "../../styles/user/ProfilePage.css";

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

  const fileInputRef = useRef(null);

  // Fetch logged-in user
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
          location: '',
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

  // Handle profile image selection
  const handleImageChange = async (e) => {
        const file = e.target.files[0];

        if (!file) {
            return;
        }

        try {

            setError('');

            // Show selected image immediately
            const imageUrl = URL.createObjectURL(file);

            setUser((prev) => ({
            ...prev,
            avatarUrl: imageUrl,
            }));


            // Upload image to backend
            const updatedUser = await uploadProfileImage(file);


            // Convert backend URL into complete URL
            const fullImageUrl = updatedUser.profile_image_url
            ? `http://127.0.0.1:8000${updatedUser.profile_image_url}`
            : '';


            // Update profile with saved image
            setUser((prev) => ({
            ...prev,
            avatarUrl: fullImageUrl,
            }));


        } catch (err) {

            setError(err.message);

        }
    };

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setUser((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save profile
  const handleSave = () => {
    setIsEditing(false);

    // API update can be added here later
  };

  // Loading state
  if (isLoading) {
    return (
      <MainLayout>
        <div className="profile-page-wrapper">
          <div className="profile-page-container">
            <div className="profile-card">
              <p>Loading profile...</p>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  // Error state
  if (error) {
    return (
      <MainLayout>
        <div className="profile-page-wrapper">
          <div className="profile-page-container">
            <div className="profile-card">
              <div className="error-badge">
                {error}
              </div>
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

          {/* Header */}
          <div className="profile-header">

            <h2>My Profile</h2>

            <button
              className="info-icon-btn"
              aria-label="Info"
            >
              ⚙️
            </button>

          </div>


          {/* User Details Card */}
          <div className="profile-card">

            {/* Top User Info */}
            <div className="profile-card-header">

              <div className="avatar-section">

                <div className="avatar-container">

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
                        : 'U'}
                    </div>
                  )}

                  <button
                    type="button"
                    className="change-photo-btn"
                    onClick={() => fileInputRef.current.click()}
                    title="Change Photo"
                  >
                    📷
                  </button>

                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageChange}
                    accept="image/*"
                    style={{ display: 'none' }}
                  />

                </div>


                <div className="user-identity">

                  <h3>
                    {user.fullName}
                  </h3>

                  <p>
                    {user.email}
                  </p>

                  <span className="user-role">
                    {user.role}
                  </span>

                </div>

              </div>


              <button
                className="edit-profile-btn"
                onClick={() =>
                  isEditing
                    ? handleSave()
                    : setIsEditing(true)
                }
              >
                {isEditing
                  ? 'Save Profile'
                  : 'Edit Profile'}
              </button>

            </div>


            {/* Profile Fields */}
            <div className="profile-fields-list">

              {/* Full Name */}
              <div className="field-group">

                <label>
                  Full Name
                </label>

                {isEditing ? (
                  <input
                    type="text"
                    name="fullName"
                    value={user.fullName}
                    onChange={handleInputChange}
                  />
                ) : (
                  <div className="field-value">
                    {user.fullName}
                  </div>
                )}

              </div>


              {/* Email */}
              <div className="field-group">

                <label>
                  Email
                </label>

                {isEditing ? (
                  <input
                    type="email"
                    name="email"
                    value={user.email}
                    onChange={handleInputChange}
                  />
                ) : (
                  <div className="field-value">
                    {user.email}
                  </div>
                )}

              </div>


              {/* Phone */}
              <div className="field-group">

                <label>
                  Phone
                </label>

                {isEditing ? (
                  <input
                    type="text"
                    name="phone"
                    value={user.phone}
                    onChange={handleInputChange}
                  />
                ) : (
                  <div className="field-value">
                    {user.phone || 'Not provided'}
                  </div>
                )}

              </div>


              {/* Role */}
              <div className="field-group">

                <label>
                  Role
                </label>

                <div className="field-value">
                  {user.role}
                </div>

              </div>


              {/* Location */}
              <div className="field-group">

                <label>
                  Location
                </label>

                {isEditing ? (
                  <input
                    type="text"
                    name="location"
                    value={user.location}
                    onChange={handleInputChange}
                    placeholder="Enter your location"
                  />
                ) : (
                  <div className="field-value">
                    {user.location || 'Not provided'}
                  </div>
                )}

              </div>

            </div>

          </div>


          {/* Registrations Section */}
          <div className="registrations-section">

            <div className="registrations-header">

              <h3>
                My Registrations
              </h3>

              <button className="view-all-btn">
                View All →
              </button>

            </div>


            <div className="registrations-list">

              <p>
                Your registered events will appear here.
              </p>

            </div>

          </div>

        </div>

      </div>

    </MainLayout>
  );
};

export default ProfilePage;
