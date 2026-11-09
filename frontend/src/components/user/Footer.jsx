import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../styles/user/MainLayout.css';

const Footer = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();

    if (!email.trim()) {
      return;
    }

    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="main-footer">
      <div className="footer-container">

        {/* ==================================================
            BRAND / ABOUT
        ================================================== */}
        <div className="footer-brand-section">

          <button
            type="button"
            className="footer-logo"
            onClick={() => navigate('/')}
            aria-label="Eventora Home"
          >
            <span className="footer-logo-icon">🌿</span>
            <span className="footer-logo-text">Eventora</span>
          </button>

          <p className="footer-description">
            Discover, register, and experience amazing events.
            Eventora makes it simple to find meaningful experiences
            and connect with communities.
          </p>

          <div className="footer-contact">
            <a href="mailto:hello@eventora.com">
              ✉️ hello@eventora.com
            </a>

            <a href="tel:+919876543210">
              📞 +91 98765 43210
            </a>

            <span>
              📍 Surat, Gujarat, India
            </span>
          </div>

        </div>


        {/* ==================================================
            QUICK LINKS
        ================================================== */}
        <div className="footer-col">
          <h4>Explore</h4>

          <ul className="footer-links">

            <li>
              <button
                type="button"
                onClick={() => navigate('/')}
              >
                Home
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => navigate('/events')}
              >
                Browse Events
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => navigate('/contact')}
              >
                About Eventora
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => navigate('/contact')}
              >
                Contact Us
              </button>
            </li>

          </ul>
        </div>


        {/* ==================================================
            EVENT CATEGORIES
        ================================================== */}
        <div className="footer-col">
          <h4>Event Categories</h4>

          <ul className="footer-links">

            <li>
              <button
                type="button"
                onClick={() => navigate('/events')}
              >
                Conferences
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => navigate('/events')}
              >
                Workshops
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => navigate('/events')}
              >
                Technology
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => navigate('/events')}
              >
                Business
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => navigate('/events')}
              >
                Entertainment
              </button>
            </li>

          </ul>
        </div>


        {/* ==================================================
            SUPPORT
        ================================================== */}
        <div className="footer-col">
          <h4>Support</h4>

          <ul className="footer-links">

            <li>
              <button
                type="button"
                onClick={() => navigate('/help-center')}
              >
                Help Center
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => navigate('/faqs')}
              >
                FAQs
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => navigate('/event-support')}
              >
                Event Support
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => navigate('/contact')}
              >
                Contact Support
              </button>
            </li>

          </ul>
        </div>


        {/* ==================================================
            NEWSLETTER
        ================================================== */}
        <div className="footer-newsletter">

          <h4>Stay in the Loop</h4>

          <p>
            Get the latest events, experiences, and Eventora
            updates delivered to your inbox.
          </p>

          {!subscribed ? (
            <form
              className="newsletter-form"
              onSubmit={handleSubscribe}
            >
              <input
                type="email"
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="Email address"
                required
              />

              <button
                type="submit"
                aria-label="Subscribe"
              >
                →
              </button>
            </form>
          ) : (
            <div className="newsletter-success">
              ✓ You're subscribed!
            </div>
          )}


          {/* ==================================================
              SOCIAL LINKS
          ================================================== */}
          <div className="footer-social-section">

            <span>Follow us</span>

            <div className="social-icons">

              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Twitter"
              >
                𝕏
              </a>

              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                ◎
              </a>

              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
              >
                in
              </a>

              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                f
              </a>

            </div>

          </div>

        </div>

      </div>


      {/* ==================================================
          FOOTER BOTTOM
      ================================================== */}
      <div className="footer-bottom">

        <div className="footer-bottom-container">

          <p>
            © {new Date().getFullYear()} Eventora. All rights reserved.
          </p>

          <div className="footer-legal-links">

            {/* These routes don't exist in App.jsx yet.
                Keep them on Contact until those pages are created. */}

            <button
              type="button"
              onClick={() => navigate('/privacy-policy')}
            >
              Privacy Policy
            </button>

            <button
              type="button"
              onClick={() => navigate('/terms-of-service')}
            >
              Terms of Service
            </button>

            <button
              type="button"
              onClick={() => navigate('/cookie-policy')}
            >
              Cookie Policy
            </button>

          </div>

        </div>

      </div>

    </footer>
  );
};

export default Footer;