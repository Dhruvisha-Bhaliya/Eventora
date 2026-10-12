
import React, { useEffect, useState } from "react";
import {
  getMyProfile,
  updateMyProfile,
} from "../../services/api";

import "../../styles/user/AttendeeProfileForm.css";

const AttendeeProfileForm = ({ onProfileLoaded }) => {
  const [profile, setProfile] = useState({
    full_name: "",
    email: "",
    phone: "",
  });

  const [savedProfile, setSavedProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getMyProfile();

        if (!active) return;

        setProfile({
          full_name: data.full_name || "",
          email: data.email || "",
          phone: data.phone || "",
        });

        setSavedProfile({
          full_name: data.full_name || "",
          email: data.email || "",
          phone: data.phone || "",
        });

        onProfileLoaded?.(data);
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load your profile.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, [onProfileLoaded]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleEdit = () => {
    setMessage("");
    setError("");
    setEditing(true);
  };

  const handleCancel = () => {
    if (savedProfile) {
      setProfile({ ...savedProfile });
    }

    setError("");
    setMessage("");
    setEditing(false);
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (!profile.full_name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!profile.email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const result = await updateMyProfile({
        full_name: profile.full_name.trim(),
        email: profile.email.trim(),
        phone: profile.phone.trim(),
      });

      const updated = result.profile;

      setProfile({
        full_name: updated.full_name || "",
        email: updated.email || "",
        phone: updated.phone || "",
      });

      setSavedProfile({
        full_name: updated.full_name || "",
        email: updated.email || "",
        phone: updated.phone || "",
      });

      onProfileLoaded?.(updated);

      setEditing(false);
      setMessage("Your profile has been saved.");
    } catch (err) {
      setError(err.message || "Unable to save your profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="attendee-profile-card">
        Loading your saved details...
      </section>
    );
  }

  if (error && !savedProfile) {
    return (
      <section className="attendee-profile-card">
        <p className="profile-error">{error}</p>
        <p>Please log in as an attendee and reopen the booking page.</p>
      </section>
    );
  }

  return (
    <section className="attendee-profile-card">
      <div className="attendee-profile-heading">
        <div>
          <h2>Attendee Details</h2>
          <p>Your details are loaded from your Eventora account.</p>
        </div>

        {!editing && (
          <button
            type="button"
            className="profile-edit-button"
            onClick={handleEdit}
          >
            Edit Details
          </button>
        )}
      </div>

      {message && <p className="profile-success">{message}</p>}
      {error && <p className="profile-error">{error}</p>}

      <form onSubmit={handleSave}>
        <div className="attendee-profile-grid">
          <div className="profile-form-field">
            <label htmlFor="attendee-full-name">Full Name</label>
            <input
              id="attendee-full-name"
              name="full_name"
              type="text"
              value={profile.full_name}
              onChange={handleChange}
              disabled={!editing || saving}
              maxLength={150}
              required
            />
          </div>

          <div className="profile-form-field">
            <label htmlFor="attendee-email">Email Address</label>
            <input
              id="attendee-email"
              name="email"
              type="email"
              value={profile.email}
              onChange={handleChange}
              disabled={!editing || saving}
              required
            />
          </div>

          <div className="profile-form-field">
            <label htmlFor="attendee-phone">Phone Number</label>
            <input
              id="attendee-phone"
              name="phone"
              type="tel"
              value={profile.phone}
              onChange={handleChange}
              disabled={!editing || saving}
              maxLength={20}
            />
          </div>
        </div>

        {editing && (
          <div className="profile-form-actions">
            <button
              type="submit"
              className="profile-save-button"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              className="profile-cancel-button"
              onClick={handleCancel}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        )}
      </form>
    </section>
  );
};

export default AttendeeProfileForm;
