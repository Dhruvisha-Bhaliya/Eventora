import React from 'react';
import '../../styles/user/MainLayout.css';

const Footer = ({ onNavigate }) => {
  return (
    <footer className="main-footer">
      <div className="footer-container">
        {/* Brand Column */}
        <div className="footer-col brand-col">
          <div className="logo-brand">
            <span className="logo-leaf">🌿</span>
            <span className="logo-title">Eventora</span>
          </div>
        </div>

        {/* Quick Links Column */}
        <div className="footer-col">
          <h4>Quick Links</h4>
          <ul className="footer-links">
            <li><button onClick={() => onNavigate('home')}>Home</button></li>
            <li><button onClick={() => onNavigate('events')}>Events</button></li>
            <li><button onClick={() => onNavigate('about')}>About</button></li>
            <li><button onClick={() => onNavigate('contact')}>Contact</button></li>
          </ul>
        </div>

        {/* Social Connect Column */}
        <div className="footer-col">
          <h4>Connect With Us</h4>
          <div className="social-icons">
            <a href="#twitter" aria-label="Twitter">🐦</a>
            <a href="#reddit" aria-label="Reddit">🌐</a>
            <a href="#discord" aria-label="Discord">💬</a>
            <a href="#instagram" aria-label="Instagram">📷</a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2026 Eventora. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;