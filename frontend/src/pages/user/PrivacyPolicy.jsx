import React from 'react';
import Header from '../../components/user/Header';
import '../../styles/user/PrivacyPolicy.css';

const PrivacyPolicy = () => {
  return (
    <div className="privacy-policy-page">
      <Header />

      <main className="policy-container">

        <section className="policy-hero">
          <div className="policy-hero-content">
            <span className="policy-label">LEGAL</span>

            <h1>Privacy Policy</h1>

            <p>
              Your privacy matters to us. This Privacy Policy explains how
              Eventora collects, uses, protects, and manages your information.
            </p>

            <span className="policy-updated">
              Last updated: October 2026
            </span>
          </div>
        </section>

        <section className="policy-content">

          <div className="policy-section">
            <h2>1. Information We Collect</h2>

            <p>
              When you use Eventora, we may collect information that you
              provide directly to us, such as your name, email address,
              contact information, profile details, and event registration
              information.
            </p>

            <p>
              We may also collect information about how you use our website,
              including pages visited, event interactions, and technical
              information required to provide and improve our services.
            </p>
          </div>

          <div className="policy-section">
            <h2>2. How We Use Your Information</h2>

            <p>Your information may be used to:</p>

            <ul>
              <li>Manage your Eventora account.</li>
              <li>Process event registrations.</li>
              <li>Provide event tickets and registration details.</li>
              <li>Send important event-related notifications.</li>
              <li>Improve our website and services.</li>
              <li>Respond to support requests.</li>
              <li>Maintain the security of our platform.</li>
            </ul>
          </div>

          <div className="policy-section">
            <h2>3. Event Registration Information</h2>

            <p>
              When you register for an event, information required by the
              event organizer may be collected and associated with your
              registration.
            </p>

            <p>
              Some events may request additional information through custom
              registration fields. The information requested may vary
              depending on the event.
            </p>
          </div>

          <div className="policy-section">
            <h2>4. Payment Information</h2>

            <p>
              If an event requires payment, payment information may be
              processed through our supported payment services. Eventora
              does not intentionally store complete payment card information
              on its own systems.
            </p>
          </div>

          <div className="policy-section">
            <h2>5. Sharing of Information</h2>

            <p>
              We may share relevant registration information with event
              organizers when necessary to manage your participation in an
              event.
            </p>

            <p>
              We do not sell your personal information. Information may also
              be disclosed when required by law or when necessary to protect
              the security and rights of Eventora and its users.
            </p>
          </div>

          <div className="policy-section">
            <h2>6. Data Security</h2>

            <p>
              We take reasonable technical and organizational measures to
              protect your information from unauthorized access, alteration,
              disclosure, or destruction.
            </p>

            <p>
              However, no internet-based service can guarantee complete
              security of information.
            </p>
          </div>

          <div className="policy-section">
            <h2>7. Your Choices</h2>

            <p>
              You may review and update certain account information through
              your Eventora profile. You may also contact us if you want to
              request assistance with your personal information.
            </p>
          </div>

          <div className="policy-section">
            <h2>8. Changes to This Policy</h2>

            <p>
              We may update this Privacy Policy from time to time. Any
              significant changes will be reflected on this page along with
              an updated revision date.
            </p>
          </div>

          <div className="policy-section">
            <h2>9. Contact Us</h2>

            <p>
              If you have questions about this Privacy Policy or how your
              information is handled, please contact the Eventora support
              team.
            </p>
          </div>

        </section>

      </main>
    </div>
  );
};

export default PrivacyPolicy;