import React from 'react';
import '../styles/user/AuthForms.css';

const AuthLayout = ({ bannerTitle, bannerDescription, bannerType, children }) => {
  return (
    <div className="auth-page-wrapper">
      <div className="auth-card">
        {/* Left Side Shared Banner Design */}
        <div className={`auth-banner ${bannerType}-banner`}>
          <div className="banner-top">
            <div className="logo-container">
              <span className="logo-icon">🌿</span>
              <span className="logo-text">Eventora</span>
            </div>
            <p className="tagline">Your Event, Our Priority</p>
          </div>

          <div className="banner-content">
            <h2>{bannerTitle}</h2>
            <p>{bannerDescription}</p>
          </div>
        </div>

        {/* Right Side Form Content */}
        <div className="auth-form-container">
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;