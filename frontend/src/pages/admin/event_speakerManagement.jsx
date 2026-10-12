import React, { useState, useEffect, useCallback } from "react";
import {
  createSpeaker,
  updateSpeaker,
  getSpeakerById,
} from "../../services/api";
import "../../styles/admin/EventSpeaker.css";
import Toast from "../../components/user/Toast";
import { ArrowLeft } from "lucide-react";

// A valid speaker ID must be a positive integer.
const isValidSpeakerId = (id) =>
  id !== null &&
  id !== undefined &&
  id !== "" &&
  id !== "new" &&
  id !== "null" &&
  id !== "undefined" &&
  Number.isInteger(Number(id)) &&
  Number(id) > 0;

const getEmptyForm = () => ({
  full_name: "",
  email: "",
  phone: "",
  job_title: "",
  company_name: "",
  expertise: "",
  bio: "",
  profile_image_url: "",
  linkedin_url: "",
  is_active: true,
});

export default function Event_speakerManagement({
  speakerId,
  onSuccess,
  onCancel,
}) {
  const [formData, setFormData] = useState(getEmptyForm);
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  const closeToast = useCallback(() => {
    setToast(null);
  }, []);

  // Load speaker details when editing.
  useEffect(() => {
    let cancelled = false;

    const fetchSpeaker = async () => {
      if (!isValidSpeakerId(speakerId)) {
        setError("");
        setFormData(getEmptyForm());
        setImagePreview("");
        setSelectedFile(null);

        const fileInput = document.getElementById("profile-file-input");
        if (fileInput) fileInput.value = "";

        setFetching(false);
        return;
      }

      setFetching(true);
      setError("");

      try {
        const data = await getSpeakerById(speakerId);

        if (cancelled) return;

        setFormData({
          full_name: data.full_name || "",
          email: data.email || "",
          phone: data.phone || "",
          job_title: data.job_title || "",
          company_name: data.company_name || "",
          expertise: data.expertise || "",
          bio: data.bio || "",
          profile_image_url: data.profile_image_url || "",
          linkedin_url: data.linkedin_url || "",
          is_active: data.is_active ?? true,
        });

        setImagePreview(data.profile_image_url || "");
        setSelectedFile(null);
      } catch (err) {
        if (cancelled) return;

        const message =
          err.message || "Failed to load speaker details.";

        setError(message);
        setToast({ message, type: "error" });
      } finally {
        if (!cancelled) setFetching(false);
      }
    };

    fetchSpeaker();

    return () => {
      cancelled = true;
    };
  }, [speakerId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);

    const fileReader = new FileReader();

    fileReader.onloadend = () => {
      setImagePreview(fileReader.result);

      setFormData((prev) => ({
        ...prev,
        profile_image_url: fileReader.result,
      }));
    };

    fileReader.readAsDataURL(file);
  };

  const resetForm = () => {
    setFormData(getEmptyForm());
    setImagePreview("");
    setSelectedFile(null);

    const fileInput = document.getElementById("profile-file-input");
    if (fileInput) fileInput.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.full_name.trim()) {
      const message = "Full Name is required.";
      setError(message);
      setToast({ message, type: "error" });
      return;
    }

    setLoading(true);

    try {
      const payload = {
        full_name: formData.full_name.trim(),
        email: formData.email.trim() || null,
        phone: formData.phone.trim() || null,
        job_title: formData.job_title.trim() || null,
        company_name: formData.company_name.trim() || null,
        expertise: formData.expertise.trim() || null,
        bio: formData.bio.trim() || null,
        profile_image_url: formData.profile_image_url || null,
        linkedin_url: formData.linkedin_url.trim() || null,
      };

      const isEdit = isValidSpeakerId(speakerId);

      if (isEdit) {
        await updateSpeaker(speakerId, {
          ...payload,
          is_active: formData.is_active,
        });

        setToast({
          message: "Speaker updated successfully!",
          type: "success",
        });
      } else {
        await createSpeaker(payload);

        resetForm();

        setToast({
          message: "Speaker added successfully!",
          type: "success",
        });
      }

      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      const message = err.message || "Something went wrong.";

      setError(message);
      setToast({ message, type: "error" });
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="loading-state">
        Loading speaker details...
      </div>
    );
  }

  const isEditMode = isValidSpeakerId(speakerId);

  return (
    <div className="speaker-page-wrapper">
      {/* Toast notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={closeToast}
        />
      )}

      <div className="speaker-card-container">
        {/* Header with Back Button */}
        <div className="speaker-header">
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="action-btn"
                style={{
                  background: "#f3f4f6",
                  border: "none",
                  borderRadius: "50%",
                  width: "2.5rem",
                  height: "2.5rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
                title="Back to Speakers"
              >
                <ArrowLeft size={20} color="#374151" />
              </button>
            )}
            <div>
              <h2 className="speaker-title">
                {isEditMode ? "Edit Speaker" : "Create New Speaker"}
              </h2>
              <p className="speaker-subtitle">
                Manage speaker profile information.
              </p>
            </div>
          </div>

          <span className="organizer-pill">ORGANIZER</span>
        </div>

        {error && (
          <div className="speaker-error-box">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="speaker-form">
          {/* Profile image and preview */}
          <div className="profile-top-section">
            <div className="image-preview-circle">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Profile Preview"
                  className="image-preview-img"
                />
              ) : (
                <svg
                  className="image-fallback-icon"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              )}
            </div>

            <div className="profile-top-info">
              <h3 className="profile-display-name">
                {formData.full_name || "New Speaker"}
              </h3>

              <p className="profile-display-sub">
                {formData.job_title || "Speaker Title"}
                {formData.company_name
                  ? ` @ ${formData.company_name}`
                  : ""}
              </p>

              <div className="file-upload-wrapper">
                <label
                  htmlFor="profile-file-input"
                  className="btn-browse-file"
                >
                  Browse File
                </label>

                <input
                  id="profile-file-input"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  style={{ display: "none" }}
                />

                <span className="file-name-display">
                  {selectedFile
                    ? selectedFile.name
                    : "No file chosen"}
                </span>
              </div>
            </div>
          </div>

          <h3 className="section-heading">
            Personal Information
          </h3>

          <div className="speaker-grid-2">
            {/* Full Name */}
            <div className="speaker-field-group">
              <label className="speaker-label">
                Full Name <span className="required-star">*</span>
              </label>
              <input
                type="text"
                name="full_name"
                required
                minLength={2}
                maxLength={150}
                value={formData.full_name}
                onChange={handleChange}
                placeholder="Enter full name"
                className="speaker-input"
              />
            </div>

            {/* Email */}
            <div className="speaker-field-group">
              <label className="speaker-label">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="speaker@example.com"
                className="speaker-input"
              />
            </div>

            {/* Phone */}
            <div className="speaker-field-group">
              <label className="speaker-label">
                Phone Number
              </label>
              <input
                type="text"
                name="phone"
                maxLength={20}
                value={formData.phone}
                onChange={handleChange}
                placeholder="+91 98765 43210"
                className="speaker-input"
              />
            </div>

            {/* Job Title */}
            <div className="speaker-field-group">
              <label className="speaker-label">
                Job Title
              </label>
              <input
                type="text"
                name="job_title"
                maxLength={150}
                value={formData.job_title}
                onChange={handleChange}
                placeholder="e.g. Senior AI/ML Engineer"
                className="speaker-input"
              />
            </div>

            {/* Company */}
            <div className="speaker-field-group">
              <label className="speaker-label">
                Company Name
              </label>
              <input
                type="text"
                name="company_name"
                maxLength={200}
                value={formData.company_name}
                onChange={handleChange}
                placeholder="Enter company name"
                className="speaker-input"
              />
            </div>

            {/* LinkedIn */}
            <div className="speaker-field-group">
              <label className="speaker-label">
                LinkedIn URL
              </label>
              <input
                type="url"
                name="linkedin_url"
                value={formData.linkedin_url}
                onChange={handleChange}
                placeholder="https://linkedin.com/in/username"
                className="speaker-input"
              />
            </div>
          </div>

          {/* Expertise */}
          <div className="speaker-field-group">
            <label className="speaker-label">Expertise</label>
            <input
              type="text"
              name="expertise"
              value={formData.expertise}
              onChange={handleChange}
              placeholder="e.g. AI, Python, Data Science"
              className="speaker-input"
            />
          </div>

          {/* Biography */}
          <div className="speaker-field-group">
            <label className="speaker-label">Biography</label>
            <textarea
              name="bio"
              rows={4}
              value={formData.bio}
              onChange={handleChange}
              placeholder="Write a short professional biography..."
              className="speaker-textarea"
            />
          </div>

          {/* Active status - edit mode only */}
          {isEditMode && (
            <div className="speaker-checkbox-row">
              <input
                type="checkbox"
                name="is_active"
                id="is_active"
                checked={formData.is_active}
                onChange={handleChange}
                className="speaker-checkbox"
              />
              <label
                htmlFor="is_active"
                className="checkbox-label"
              >
                Active Speaker Status
              </label>
            </div>
          )}

          {/* Actions */}
          <div className="speaker-actions">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="btn-speaker-cancel"
                disabled={loading}
              >
                Cancel
              </button>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-speaker-submit"
            >
              {loading
                ? "Saving..."
                : isEditMode
                  ? "Update Speaker"
                  : "Create Speaker"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}