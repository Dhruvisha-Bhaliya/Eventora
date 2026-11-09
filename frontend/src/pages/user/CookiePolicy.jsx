import React from 'react';
import Header from '../../components/user/Header';
import '../../styles/user/CookiePolicy.css';

const CookiePolicy = () => {
  return (
    <div className="cookie-policy-page">
      <Header />

      <main className="cookie-container">

        <section className="cookie-hero">
          <div className="cookie-hero-content">
            <span className="cookie-label">LEGAL</span>

            <h1>Cookie Policy</h1>

            <p>
              This Cookie Policy explains how Eventora uses cookies and
              similar technologies to provide and improve our services.
            </p>

            <span className="cookie-updated">
              Last updated: October 2026
            </span>
          </div>
        </section>

        <section className="cookie-content">

          <div className="cookie-section">
            <h2>1. What Are Cookies?</h2>

            <p>
              Cookies are small text files stored on your device when you
              visit a website. They help websites remember information and
              provide a better user experience.
            </p>
          </div>

          <div className="cookie-section">
            <h2>2. How Eventora Uses Cookies</h2>

            <p>
              Eventora may use cookies and similar technologies to help
              operate the website, remember preferences, maintain sessions,
              and understand how users interact with our platform.
            </p>
          </div>

          <div className="cookie-section">
            <h2>3. Types of Cookies We May Use</h2>

            <h3>Essential Cookies</h3>

            <p>
              These cookies are required for important website functionality,
              such as authentication, account sessions, and security.
            </p>

            <h3>Preference Cookies</h3>

            <p>
              These cookies may remember choices and preferences to provide
              a more convenient experience.
            </p>

            <h3>Analytics Cookies</h3>

            <p>
              Analytics technologies may help us understand how visitors
              interact with Eventora so that we can improve the platform.
            </p>
          </div>

          <div className="cookie-section">
            <h2>4. Managing Cookies</h2>

            <p>
              Most web browsers allow you to control or delete cookies
              through their settings. Disabling certain cookies may affect
              the functionality of some parts of Eventora.
            </p>
          </div>

          <div className="cookie-section">
            <h2>5. Third-Party Services</h2>

            <p>
              Some services used by Eventora may place or access cookies or
              similar technologies on your device. These services may have
              their own privacy and cookie policies.
            </p>
          </div>

          <div className="cookie-section">
            <h2>6. Updates to This Cookie Policy</h2>

            <p>
              We may update this Cookie Policy from time to time to reflect
              changes in our services, technologies, or legal requirements.
            </p>
          </div>

          <div className="cookie-section">
            <h2>7. Contact Us</h2>

            <p>
              If you have questions about how Eventora uses cookies, please
              contact our support team.
            </p>
          </div>

        </section>

      </main>
    </div>
  );
};

export default CookiePolicy;