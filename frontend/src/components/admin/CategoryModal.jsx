import React, { useState, useEffect } from 'react';
import '../../styles/admin/ManageCategories.css';

const EMPTY_FORM = { name: '', description: '', is_active: true };

const CategoryModal = ({ category, onSave, onClose }) => {
  const isEdit = Boolean(category);

  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name || '',
        description: category.description || '',
        is_active: Boolean(category.is_active),
      });
    } else {
      setFormData(EMPTY_FORM);
    }
    setFormError('');
  }, [category]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (formData.name.trim().length < 2) {
      setFormError('Category name must be at least 2 characters.');
      return;
    }

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim() || null,
      is_active: formData.is_active,
    };

    try {
      setSaving(true);
      await onSave(payload, category ? category.category_id : null);
    } catch (err) {
      console.error('Save category failed:', err);
      setFormError(err.message || 'Failed to save category.');
    } finally {
      setSaving(false);
    }
  };

  const handleOverlayClick = () => {
    if (!saving) onClose();
  };

  return (
    <div className="category-modal-overlay" onClick={handleOverlayClick}>
      <div className="category-modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="category-modal-title">
          {isEdit ? 'Edit Category' : 'Add New Category'}
        </h2>

        {formError && <div className="alert-error">{formError}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">
              Category Name <span className="required">*</span>
            </label>
            <input
              type="text"
              name="name"
              className="form-input"
              placeholder="e.g., Technology"
              value={formData.name}
              onChange={handleChange}
              minLength={2}
              maxLength={80}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              className="form-textarea"
              placeholder="Short description of this category..."
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div className="category-active-row">
            <input
              type="checkbox"
              id="cat-active"
              name="is_active"
              checked={formData.is_active}
              onChange={handleChange}
            />
            <label htmlFor="cat-active" className="form-label category-active-label">
              Active (visible when creating events)
            </label>
          </div>

          <div className="form-actions-bar">
            <button
              type="button"
              className="btn-cancel"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" className="btn-submit" disabled={saving}>
              {saving
                ? 'Saving...'
                : isEdit
                ? ' Update Category'
                : ' Save Category'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CategoryModal;