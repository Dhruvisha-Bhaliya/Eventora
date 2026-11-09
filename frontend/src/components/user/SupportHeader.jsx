import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import '../../styles/user/SupportHeader.css';

const SupportHeader = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);

  const goTo = (path) => {
    navigate(path);
    setMenuOpen(false);
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <header className="support-header">

      <div className="support-header-container">

        {/* ==================================================
            LOGO
        ================================================== */}
        <button
          type="button"
          className="support-logo"
          onClick={() => goTo('/')}
          aria-label="Go to Eventora Home"
        >
          <span className="support-logo-icon">
            🌿
          </span>

          <span className="support-logo-text">
            Eventora
          </span>
        </button>


        {/* ==================================================
            DESKTOP NAVIGATION
        ================================================== */}
        <nav className="support-nav">

          <button
            type="button"
            className={isActive('/') ? 'active' : ''}
            onClick={() => goTo('/')}
          >
            Home
          </button>

          <button
            type="button"
            className={isActive('/events') ? 'active' : ''}
            onClick={() => goTo('/events')}
          >
            Events
          </button>

          <button
            type="button"
            className={
              isActive('/my-registration')
                ? 'active'
                : ''
            }
            onClick={() => goTo('/my-registration')}
          >
            My Registration
          </button>

          <button
            type="button"
            className={isActive('/profile') ? 'active' : ''}
            onClick={() => goTo('/profile')}
          >
            Profile
          </button>

        </nav>


        {/* ==================================================
            RIGHT SIDE
        ================================================== */}
        <div className="support-header-actions">

          <button
            type="button"
            className="support-home-button"
            onClick={() => goTo('/')}
          >
            Back to Home
            <span>→</span>
          </button>

        </div>


        {/* ==================================================
            MOBILE MENU BUTTON
        ================================================== */}
        <button
          type="button"
          className={
            menuOpen
              ? 'support-menu-button open'
              : 'support-menu-button'
          }
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

      </div>


      {/* ==================================================
          MOBILE NAVIGATION
      ================================================== */}
      {menuOpen && (
        <div className="support-mobile-menu">

          <button
            type="button"
            className={isActive('/') ? 'active' : ''}
            onClick={() => goTo('/')}
          >
            Home
          </button>

          <button
            type="button"
            className={isActive('/events') ? 'active' : ''}
            onClick={() => goTo('/events')}
          >
            Events
          </button>

          <button
            type="button"
            className={
              isActive('/my-registration')
                ? 'active'
                : ''
            }
            onClick={() => goTo('/my-registration')}
          >
            My Registration
          </button>

          <button
            type="button"
            className={isActive('/profile') ? 'active' : ''}
            onClick={() => goTo('/profile')}
          >
            Profile
          </button>

          <button
            type="button"
            className="mobile-home-button"
            onClick={() => goTo('/')}
          >
            Back to Home →
          </button>

        </div>
      )}

    </header>
  );
};

export default SupportHeader;