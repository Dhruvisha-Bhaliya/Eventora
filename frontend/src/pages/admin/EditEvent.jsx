import React, { useState, useEffect } from 'react';
import { getCategories, getSpeakers, getEventById, updateEvent } from '../../services/api';
import { showSuccessToast } from '../../utils/alerts';
import '../../styles/admin/CreateEvent.css';

const EditEvent = ({ eventId, onEventUpdated }) => {
  const [categories, setCategories] = useState([]);
  const [availableSpeakers, setAvailableSpeakers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [bannerPreview, setBannerPreview] = useState(null);
  const [bannerFile, setBannerFile] = useState(null);

  // Form State initialized to match backend schema including speakers
  const [formData, setFormData] = useState({
    category_id: '',
    title: '',
    description: '',
    event_type: 'Conferencing',
    banner_url: '',
    start_datetime: '',
    end_datetime: '',
    registration_deadline: '',
    venue_name: '',
    address: '',
    latitude: '',
    longitude: '',
    capacity: 100,
    price: '0.00',
    currency: 'INR',
    is_paid: false,
    status: 'DRAFT',
    food_menu: [],
    speakers: [],
  });

  // Safely converts ISO datetime string to local 'YYYY-MM-DDTHH:mm' for datetime-local input
  const formatForDateTimeLocal = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setFetching(true);
        const [categoriesData, speakersData, eventData] = await Promise.all([
          getCategories(),
          getSpeakers(false), // Fetch active speakers
          getEventById(eventId),
        ]);

        setCategories(categoriesData || []);
        setAvailableSpeakers(speakersData || []);

        if (eventData) {
          setFormData({
            category_id: eventData.category_id ? String(eventData.category_id) : '',
            title: eventData.title || '',
            description: eventData.description || '',
            event_type: eventData.event_type || 'Conferencing',
            banner_url: eventData.banner_url || '',
            start_datetime: formatForDateTimeLocal(eventData.start_datetime),
            end_datetime: formatForDateTimeLocal(eventData.end_datetime),
            registration_deadline: formatForDateTimeLocal(eventData.registration_deadline),
            venue_name: eventData.venue_name || '',
            address: eventData.address || '',
            latitude: eventData.latitude !== null && eventData.latitude !== undefined ? String(eventData.latitude) : '',
            longitude: eventData.longitude !== null && eventData.longitude !== undefined ? String(eventData.longitude) : '',
            capacity: eventData.capacity || 100,
            price: eventData.price ? String(eventData.price) : '0.00',
            currency: eventData.currency || 'INR',
            is_paid: Boolean(eventData.is_paid),
            status: eventData.status || 'DRAFT',
            food_menu: Array.isArray(eventData.food_menu)
              ? eventData.food_menu.map((item) => ({
                  item_name: item.item_name || '',
                  food_category: item.food_category || 'Main Course',
                  description: item.description || '',
                  is_vegetarian: Boolean(item.is_vegetarian),
                  price: item.price ? String(item.price) : '0.00',
                }))
              : [],
            speakers: Array.isArray(eventData.speakers)
              ? eventData.speakers.map((s) => ({
                  speaker_id: s.speaker_id || '',
                  speaker_role: s.speaker_role || 'SPEAKER',
                  display_order: s.display_order || 1,
                }))
              : [],
          });

          if (eventData.banner_url) {
            setBannerPreview(eventData.banner_url);
          }
        }
      } catch (err) {
        console.error('Failed to load edit event data:', err);
        setErrorMessage('Failed to load event details.');
      } finally {
        setFetching(false);
      }
    };

    if (eventId) {
      fetchData();
    }
  }, [eventId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name === 'is_paid') {
      const isPaid = value === 'true';
      setFormData((prev) => ({
        ...prev,
        is_paid: isPaid,
        price: isPaid ? (prev.price === '0.00' ? '100.00' : prev.price) : '0.00',
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleBannerFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setBannerFile(file);
      setBannerPreview(URL.createObjectURL(file));
    }
  };

  // Food Menu Handlers
  const handleAddFoodItem = () => {
    setFormData((prev) => ({
      ...prev,
      food_menu: [
        ...prev.food_menu,
        {
          item_name: '',
          food_category: 'Main Course',
          description: '',
          is_vegetarian: false,
          price: '0.00',
        },
      ],
    }));
  };

  const handleFoodItemChange = (index, field, value) => {
    setFormData((prev) => {
      const updatedMenu = [...prev.food_menu];
      updatedMenu[index] = {
        ...updatedMenu[index],
        [field]: value,
      };
      return { ...prev, food_menu: updatedMenu };
    });
  };

  const handleRemoveFoodItem = (index) => {
    setFormData((prev) => ({
      ...prev,
      food_menu: prev.food_menu.filter((_, i) => i !== index),
    }));
  };

  // Speaker Assignment Handlers
  const handleAddSpeakerAssignment = () => {
    setFormData((prev) => ({
      ...prev,
      speakers: [
        ...prev.speakers,
        {
          speaker_id: '',
          speaker_role: 'SPEAKER',
          display_order: prev.speakers.length + 1,
        },
      ],
    }));
  };

  const handleSpeakerAssignmentChange = (index, field, value) => {
    setFormData((prev) => {
      const updatedSpeakers = [...prev.speakers];
      updatedSpeakers[index] = {
        ...updatedSpeakers[index],
        [field]: field === 'speaker_id' || field === 'display_order' ? (value ? parseInt(value, 10) : '') : value,
      };
      return { ...prev, speakers: updatedSpeakers };
    });
  };

  const handleRemoveSpeakerAssignment = (index) => {
    setFormData((prev) => ({
      ...prev,
      speakers: prev.speakers.filter((_, i) => i !== index).map((s, idx) => ({ ...s, display_order: idx + 1 })),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');

    if (!formData.category_id) {
      setErrorMessage('Please select an event category.');
      setLoading(false);
      return;
    }

    if (new Date(formData.end_datetime) <= new Date(formData.start_datetime)) {
      setErrorMessage('End datetime must be after start datetime.');
      setLoading(false);
      return;
    }

    if (new Date(formData.registration_deadline) > new Date(formData.start_datetime)) {
      setErrorMessage('Registration deadline cannot be after start datetime.');
      setLoading(false);
      return;
    }

    // Check for duplicate speaker assignments
    const speakerIds = formData.speakers.map(s => s.speaker_id);
    if (new Set(speakerIds).size !== speakerIds.length) {
      setErrorMessage("You cannot assign the same speaker multiple times to the same event.");
      setLoading(false);
      return;
    }

    // Payload formatted strictly to match backend Pydantic schema
    const payload = {
      category_id: parseInt(formData.category_id, 10),
      title: formData.title,
      description: formData.description,
      event_type: formData.event_type,
      banner_url: formData.banner_url || null,
      start_datetime: new Date(formData.start_datetime).toISOString(),
      end_datetime: new Date(formData.end_datetime).toISOString(),
      registration_deadline: new Date(formData.registration_deadline).toISOString(),
      venue_name: formData.venue_name || null,
      address: formData.address || null,
      latitude: formData.latitude !== '' ? parseFloat(formData.latitude) : null,
      longitude: formData.longitude !== '' ? parseFloat(formData.longitude) : null,
      capacity: parseInt(formData.capacity, 10),
      price: parseFloat(formData.price || 0).toFixed(2),
      currency: formData.currency,
      is_paid: formData.is_paid,
      status: formData.status,
      food_menu: formData.food_menu.map((item) => ({
        item_name: item.item_name,
        food_category: item.food_category,
        description: item.description || null,
        is_vegetarian: Boolean(item.is_vegetarian),
        price: parseFloat(item.price || 0).toFixed(2),
      })),
      speakers: formData.speakers.map((s) => ({
        speaker_id: parseInt(s.speaker_id, 10),
        speaker_role: s.speaker_role,
        display_order: parseInt(s.display_order, 10) || 1,
      })),
    };

    try {
      const result = await updateEvent(eventId, payload, bannerFile);
      await showSuccessToast('Event updated successfully!');

      if (onEventUpdated) {
        onEventUpdated(result);
      } else {
        window.location.href = '/admin/events';
      }
    } catch (err) {
      console.error('Update failed:', err);
      setErrorMessage(err.response?.data?.detail || err.message || 'An error occurred while updating the event.');
    } finally {
      setLoading(false);
    }
  };

  const selectedCategoryObj = categories.find(
    (c) => (c.category_id || c.id) === parseInt(formData.category_id, 10)
  );
  const selectedCategoryName = selectedCategoryObj
    ? selectedCategoryObj.category_name || selectedCategoryObj.name
    : 'Selected Category';

  if (fetching) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading event details...</div>;
  }

  return (
    <div className="create-event-container">
      <div>
        <h1 className="create-event-header-title">Edit Event</h1>
        <p className="create-event-header-subtitle">
          Update details below to modify the existing event.
        </p>
      </div>

      {errorMessage && <div className="alert-error">{errorMessage}</div>}

      <form onSubmit={handleSubmit}>
        <div className="create-event-grid">
          {/* LEFT FORM SECTION */}
          <div className="form-sections-container">
            {/* Basic Info & Dates */}
            <div className="form-card-row">
              <div className="form-card">
                <h3 className="form-section-title">ℹ️ Basic Information</h3>

                <div className="form-group">
                  <label className="form-label">
                    Event Name <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    name="title"
                    className="form-input"
                    placeholder="Enter event name"
                    value={formData.title}
                    onChange={handleChange}
                    minLength={2}
                    maxLength={200}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Event Category <span className="required">*</span>
                  </label>
                  <select
                    name="category_id"
                    className="form-select"
                    value={formData.category_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map((cat) => {
                      const catId = cat.category_id || cat.id;
                      const catName = cat.category_name || cat.name;
                      return (
                        <option key={catId} value={catId}>
                          {catName}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Event Type <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    name="event_type"
                    className="form-input"
                    placeholder="e.g., Conferencing, Workshop"
                    value={formData.event_type}
                    onChange={handleChange}
                    maxLength={50}
                    required
                  />
                </div>
              </div>

              <div className="form-card">
                <h3 className="form-section-title">📅 Date & Time</h3>

                <div className="form-group">
                  <label className="form-label">
                    Start Date & Time <span className="required">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    name="start_datetime"
                    className="form-input"
                    value={formData.start_datetime}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    End Date & Time <span className="required">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    name="end_datetime"
                    className="form-input"
                    value={formData.end_datetime}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Registration Deadline <span className="required">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    name="registration_deadline"
                    className="form-input"
                    value={formData.registration_deadline}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Venue & Event Details */}
            <div className="form-card-row">
              <div className="form-card">
                <h3 className="form-section-title">📍 Venue & Location</h3>

                <div className="form-group">
                  <label className="form-label">Venue Name</label>
                  <input
                    type="text"
                    name="venue_name"
                    className="form-input"
                    placeholder="Enter venue name"
                    value={formData.venue_name}
                    onChange={handleChange}
                    maxLength={150}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Address</label>
                  <input
                    type="text"
                    name="address"
                    className="form-input"
                    placeholder="Enter full address"
                    value={formData.address}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group-row">
                  <div className="form-group">
                    <label className="form-label">Latitude</label>
                    <input
                      type="number"
                      step="any"
                      name="latitude"
                      className="form-input"
                      placeholder="Latitude"
                      value={formData.latitude}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Longitude</label>
                    <input
                      type="number"
                      step="any"
                      name="longitude"
                      className="form-input"
                      placeholder="Longitude"
                      value={formData.longitude}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              <div className="form-card">
                <h3 className="form-section-title">📋 Event Details</h3>

                <div className="form-group-row">
                  <div className="form-group">
                    <label className="form-label">
                      Capacity <span className="required">*</span>
                    </label>
                    <input
                      type="number"
                      name="capacity"
                      className="form-input"
                      min="1"
                      value={formData.capacity}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      Is Paid? <span className="required">*</span>
                    </label>
                    <select
                      name="is_paid"
                      className="form-select"
                      value={formData.is_paid ? 'true' : 'false'}
                      onChange={handleChange}
                    >
                      <option value="false">Free</option>
                      <option value="true">Paid</option>
                    </select>
                  </div>
                </div>

                <div className="form-group-row">
                  <div className="form-group">
                    <label className="form-label">Price</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      name="price"
                      className="form-input"
                      disabled={!formData.is_paid}
                      value={formData.price}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Currency</label>
                    <input
                      type="text"
                      name="currency"
                      className="form-input"
                      maxLength={3}
                      value={formData.currency}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Status <span className="required">*</span>
                  </label>
                  <select
                    name="status"
                    className="form-select"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="DRAFT">DRAFT</option>
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Description & Image Upload */}
            <div className="form-card-row">
              <div className="form-card">
                <h3 className="form-section-title">📝 Description</h3>
                <div className="form-group">
                  <textarea
                    name="description"
                    className="form-textarea"
                    placeholder="Enter event description..."
                    value={formData.description}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-card">
                <h3 className="form-section-title">🖼️ Event Banner Image</h3>
                <label className="image-upload-box">
                  <div className="image-upload-icon">☁️</div>
                  <div className="image-upload-text">
                    <strong>Click to replace image</strong> or drag and drop
                    <br />
                    <span>JPG, PNG, WEBP</span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleBannerFileChange}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
            </div>

            {/* FOOD MENU SECTION */}
            <div className="form-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1rem',
                }}
              >
                <h3 className="form-section-title" style={{ margin: 0 }}>
                  🍽️ Food Menu
                </h3>
                <button
                  type="button"
                  onClick={handleAddFoodItem}
                  style={{
                    padding: '6px 12px',
                    backgroundColor: '#10b981',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                  }}
                >
                  + Add Food Item
                </button>
              </div>

              {formData.food_menu.length === 0 ? (
                <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>No food items added yet.</p>
              ) : (
                formData.food_menu.map((item, index) => (
                  <div
                    key={index}
                    style={{
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      padding: '12px',
                      marginBottom: '12px',
                      backgroundColor: '#f9fafb',
                    }}
                  >
                    <div className="form-group-row">
                      <div className="form-group">
                        <label className="form-label">
                          Item Name <span className="required">*</span>
                        </label>
                        <input
                          type="text"
                          className="form-input"
                          maxLength={150}
                          placeholder="e.g., Paneer Butter Masala"
                          value={item.item_name}
                          onChange={(e) => handleFoodItemChange(index, 'item_name', e.target.value)}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">
                          Category <span className="required">*</span>
                        </label>
                        <input
                          type="text"
                          className="form-input"
                          maxLength={50}
                          placeholder="e.g., Main Course, Starter"
                          value={item.food_category}
                          onChange={(e) => handleFoodItemChange(index, 'food_category', e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="form-group-row">
                      <div className="form-group">
                        <label className="form-label">Price ({formData.currency})</label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          className="form-input"
                          value={item.price}
                          onChange={(e) => handleFoodItemChange(index, 'price', e.target.value)}
                        />
                      </div>
                      <div
                        className="form-group"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          marginTop: '20px',
                        }}
                      >
                        <input
                          type="checkbox"
                          id={`edit-veg-${index}`}
                          checked={item.is_vegetarian}
                          onChange={(e) => handleFoodItemChange(index, 'is_vegetarian', e.target.checked)}
                        />
                        <label
                          htmlFor={`edit-veg-${index}`}
                          className="form-label"
                          style={{ margin: 0, cursor: 'pointer' }}
                        >
                          Vegetarian 🟢
                        </label>
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Description</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Short description of the item"
                        value={item.description || ''}
                        onChange={(e) => handleFoodItemChange(index, 'description', e.target.value)}
                      />
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => handleRemoveFoodItem(index)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#ef4444',
                          cursor: 'pointer',
                          fontSize: '0.85rem',
                        }}
                      >
                        🗑️ Remove Item
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* SPEAKERS SECTION */}
            <div className="form-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 className="form-section-title" style={{ margin: 0 }}>🎙️ Event Speakers</h3>
                <button
                  type="button"
                  onClick={handleAddSpeakerAssignment}
                  style={{
                    padding: '6px 12px',
                    backgroundColor: '#163b2f',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                  }}
                >
                  + Assign Speaker
                </button>
              </div>

              {formData.speakers.length === 0 ? (
                <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>No speakers assigned yet (optional).</p>
              ) : (
                formData.speakers.map((speakerAssignment, index) => (
                  <div
                    key={index}
                    style={{
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      padding: '12px',
                      marginBottom: '12px',
                      backgroundColor: '#f9fafb',
                    }}
                  >
                    <div className="form-group-row">
                      <div className="form-group" style={{ flex: 2 }}>
                        <label className="form-label">Select Speaker <span className="required">*</span></label>
                        <select
                          className="form-select"
                          value={speakerAssignment.speaker_id}
                          onChange={(e) => handleSpeakerAssignmentChange(index, 'speaker_id', e.target.value)}
                          required
                        >
                          <option value="">-- Choose active speaker --</option>
                          {availableSpeakers.map((sp) => (
                            <option key={sp.speaker_id} value={sp.speaker_id}>
                              {sp.full_name} {sp.job_title ? `(${sp.job_title})` : ''}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="form-group" style={{ flex: 1.5 }}>
                        <label className="form-label">Role <span className="required">*</span></label>
                        <select
                          className="form-select"
                          value={speakerAssignment.speaker_role}
                          onChange={(e) => handleSpeakerAssignmentChange(index, 'speaker_role', e.target.value)}
                          required
                        >
                          <option value="SPEAKER">SPEAKER</option>
                          <option value="HOST">HOST</option>
                          <option value="MENTOR">MENTOR</option>
                          <option value="JUDGE">JUDGE</option>
                          <option value="PANELIST">PANELIST</option>
                          <option value="GUEST">GUEST</option>
                        </select>
                      </div>

                      <div className="form-group" style={{ flex: 0.8 }}>
                        <label className="form-label">Order</label>
                        <input
                          type="number"
                          min="1"
                          className="form-input"
                          value={speakerAssignment.display_order}
                          onChange={(e) => handleSpeakerAssignmentChange(index, 'display_order', e.target.value)}
                        />
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => handleRemoveSpeakerAssignment(index)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#ef4444',
                          cursor: 'pointer',
                          fontSize: '0.85rem',
                        }}
                      >
                        🗑️ Remove Assignment
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Action Buttons */}
            <div className="form-actions-bar">
              <button type="button" className="btn-cancel" onClick={() => window.history.back()}>
                Cancel
              </button>
              <button type="submit" className="btn-submit" disabled={loading}>
                {loading ? 'Updating Event...' : '💾 Update Event'}
              </button>
            </div>
          </div>

          {/* RIGHT LIVE PREVIEW */}
          <div className="preview-container">
            <div className="preview-card">
              {bannerPreview ? (
                <img src={bannerPreview} alt="Event Preview Banner" className="preview-banner" />
              ) : (
                <div className="preview-banner">Banner Image Preview</div>
              )}

              <div className="preview-content">
                <div className="preview-header">📋 Event Live Preview</div>

                <div className="preview-item">
                  <div className="preview-item-label">Event Name</div>
                  <div className="preview-item-value">{formData.title || 'Untitled Event'}</div>
                </div>

                <div className="preview-item">
                  <div className="preview-item-label">Category</div>
                  <div className="preview-item-value">{selectedCategoryName}</div>
                </div>

                <div className="preview-item">
                  <div className="preview-item-label">Date & Time</div>
                  <div className="preview-item-value">
                    {formData.start_datetime ? new Date(formData.start_datetime).toLocaleString() : 'Not Set'}
                  </div>
                </div>

                <div className="preview-item">
                  <div className="preview-item-label">Venue</div>
                  <div className="preview-item-value">{formData.venue_name || 'Location Not Set'}</div>
                </div>

                <div className="preview-item">
                  <div className="preview-item-label">Capacity</div>
                  <div className="preview-item-value">{formData.capacity} Seats</div>
                </div>

                <div className="preview-item">
                  <div className="preview-item-label">Price</div>
                  <div className="preview-item-value">
                    {formData.is_paid ? `${formData.currency} ${formData.price}` : 'Free'}
                  </div>
                </div>

                {/* FOOD MENU LIVE PREVIEW */}
                <div className="preview-item" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                  <div className="preview-item-label">Food Menu ({formData.food_menu.length})</div>
                  {formData.food_menu.length > 0 ? (
                    <ul style={{ paddingLeft: '1.2rem', margin: '4px 0 0 0', fontSize: '0.85rem' }}>
                      {formData.food_menu.map((food, idx) => (
                        <li key={idx}>
                          {food.item_name || 'Item'} ({food.food_category}) -{' '}
                          {food.is_vegetarian ? '🟢 Veg' : '🔴 Non-Veg'}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="preview-item-value" style={{ color: '#9ca3af' }}>
                      No food items added
                    </div>
                  )}
                </div>

                {/* SPEAKERS LIVE PREVIEW */}
                <div className="preview-item" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                  <div className="preview-item-label">Assigned Speakers ({formData.speakers.length})</div>
                  {formData.speakers.length > 0 ? (
                    <ul style={{ paddingLeft: '1.2rem', margin: '4px 0 0 0', fontSize: '0.85rem' }}>
                      {formData.speakers.map((spItem, idx) => {
                        const matchedSp = availableSpeakers.find(s => s.speaker_id === Number(spItem.speaker_id));
                        return (
                          <li key={idx}>
                            {matchedSp ? matchedSp.full_name : 'Selected Speaker'} <span style={{ color: '#059669', fontWeight: 600 }}>({spItem.speaker_role})</span>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <div className="preview-item-value" style={{ color: '#9ca3af' }}>No speakers assigned</div>
                  )}
                </div>

                <div className="preview-item">
                  <div className="preview-item-label">Status</div>
                  <span className="preview-status-tag">{formData.status}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default EditEvent;