import React, { useState } from 'react';
import { registerUser } from '../../services/api';
import Toast from '../user/Toast';

const RegisterForm = ({ onSwitchToLogin }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    role: 'ATTENDEE', // Default enum value matching UserRole
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const email = formData.email.trim().toLowerCase();

    // Check email domain
    const isOrganizerEmail = email.endsWith('@eventora.com');
    const isAttendeeEmail = email.endsWith('@gmail.com');

    // Validate email domain
    if (!isOrganizerEmail && !isAttendeeEmail) {
      setError(
        'Please use an @eventora.com email for Organizer or a @gmail.com email for Attendee.'
      );
      return;
    }

    // Validate selected role against email domain
    if (isOrganizerEmail && formData.role !== 'ORGANIZER') {
      setError(
        'Warning: @eventora.com email addresses can only register as Organizer.'
      );
      return;
    }

    if (isAttendeeEmail && formData.role !== 'ATTENDEE') {
      setError(
        'Warning: @gmail.com email addresses can only register as Attendee.'
      );
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match!');
      return;
    }

    setLoading(true);

    try {
      // Mapping frontend input names to exact Pydantic model keys
      const payload = {
        full_name: formData.fullName,
        email: formData.email,
        phone: formData.phone ? `+91${formData.phone}` : null,
        role: formData.role,
        password: formData.password,
      };

      await registerUser(payload);
      setToast({
        type: 'success',
        message: 'Your Eventora account has been created successfully.'
        });

        setTimeout(() => {
        onSwitchToLogin();
        }, 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
        {toast && (
            <Toast
                message={toast.message}
                type={toast.type}
                onClose={() => setToast(null)}
            />
        )}
      <h2 className="form-title">Create Account</h2>
      <p className="form-subtitle">Fill in your details to get started</p>

      {error && <div className="error-badge">{error}</div>}

      <form onSubmit={handleSubmit} className="auth-form">
        <div className="form-group">
          <label htmlFor="reg-fullname">Full Name</label>
          <input
            type="text"
            id="reg-fullname"
            name="fullName"
            placeholder="Enter your full name"
            value={formData.fullName}
            onChange={handleChange}
            minLength={2}
            maxLength={100}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="reg-email">Email Address</label>
          <input
            type="email"
            id="reg-email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="reg-phone">Phone Number</label>
          <div className="phone-input-wrapper">
            <span className="country-code">+91</span>
            <input
              type="tel"
              id="reg-phone"
              name="phone"
              placeholder="Enter your phone number"
              value={formData.phone}
              onChange={handleChange}
              maxLength={10}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="reg-role">Role</label>
          <select
            id="reg-role"
            name="role"
            className="form-select"
            value={formData.role}
            onChange={handleChange}
            required
          >
            <option value="ATTENDEE">Attendee</option>
            <option value="ORGANIZER">Organizer</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="reg-password">Password</label>
          <div className="password-input-wrapper">
            <input
              type={showPassword ? 'text' : 'password'}
              id="reg-password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              minLength={8}
              maxLength={128}
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? '👁️' : '👁️‍🗨️'}
            </button>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="reg-confirm-password">Confirm Password</label>
          <div className="password-input-wrapper">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              id="reg-confirm-password"
              name="confirmPassword"
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
            </button>
          </div>
        </div>

        <button type="submit" className="submit-btn margin-top-md" disabled={loading}>
          {loading ? 'Creating Account...' : 'Sign Up'}
        </button>

        <p className="switch-auth-text margin-top-md">
          Already have an account?{' '}
          <button type="button" onClick={onSwitchToLogin} className="link-btn">
            Login
          </button>
        </p>
      </form>
    </>
  );
};

export default RegisterForm;