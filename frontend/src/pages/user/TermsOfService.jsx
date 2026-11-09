import React from 'react';
import Header from '../../components/user/Header';
import '../../styles/user/TermsOfService.css';

const TermsOfService = () => {
  return (
    <div className="terms-page">
      <Header />

      <main className="terms-container">

        <section className="terms-hero">
          <div className="terms-hero-content">
            <span className="terms-label">LEGAL</span>

            <h1>Terms of Service</h1>

            <p>
              These terms explain the rules and conditions for using the
              Eventora platform and its event registration services.
            </p>

            <span className="terms-updated">
              Last updated: October 2026
            </span>
          </div>
        </section>

        <section className="terms-content">

          <div className="terms-section">
            <h2>1. Acceptance of Terms</h2>

            <p>
              By accessing or using Eventora, you agree to comply with these
              Terms of Service. If you do not agree with these terms, please
              do not use the platform.
            </p>
          </div>

          <div className="terms-section">
            <h2>2. Using Eventora</h2>

            <p>
              Eventora provides an online platform that allows users to
              discover events, register for events, manage registrations,
              receive event information, and access related services.
            </p>

            <p>
              You agree to use Eventora only for lawful purposes and in a
              manner that does not interfere with the operation of the
              platform.
            </p>
          </div>

          <div className="terms-section">
            <h2>3. User Accounts</h2>

            <p>
              You are responsible for maintaining the accuracy of the
              information associated with your account.
            </p>

            <p>
              You are also responsible for keeping your account credentials
              secure and for activity performed through your account.
            </p>
          </div>

          <div className="terms-section">
            <h2>4. Event Registration</h2>

            <p>
              When registering for an event, you agree to provide accurate
              and complete information.
            </p>

            <p>
              Event-specific requirements, registration limits, cancellation
              policies, and other conditions may be established by the
              respective event organizer.
            </p>
          </div>

          <div className="terms-section">
            <h2>5. Payments and Refunds</h2>

            <p>
              Some events may require payment. Payment amounts, refund
              conditions, cancellation rules, and related policies may vary
              depending on the event.
            </p>

            <p>
              Users should review the event-specific information before
              completing a paid registration.
            </p>
          </div>

          <div className="terms-section">
            <h2>6. Prohibited Activities</h2>

            <p>You must not:</p>

            <ul>
              <li>Use Eventora for unlawful purposes.</li>
              <li>Provide false or misleading registration information.</li>
              <li>Attempt to gain unauthorized access to the platform.</li>
              <li>Interfere with the security or operation of the service.</li>
              <li>Abuse event registration or ticketing functionality.</li>
            </ul>
          </div>

          <div className="terms-section">
            <h2>7. Event Organizers</h2>

            <p>
              Event organizers are responsible for the information,
              schedules, venues, policies, and requirements associated with
              their events.
            </p>

            <p>
              Eventora may provide the technology for event registration but
              does not guarantee that every event will occur exactly as
              originally described.
            </p>
          </div>

          <div className="terms-section">
            <h2>8. Service Availability</h2>

            <p>
              We aim to keep Eventora available and reliable. However,
              temporary interruptions may occur because of maintenance,
              technical problems, network issues, or circumstances beyond
              our control.
            </p>
          </div>

          <div className="terms-section">
            <h2>9. Changes to These Terms</h2>

            <p>
              Eventora may update these Terms of Service when necessary.
              Updated terms will be published on this page with a revised
              date.
            </p>
          </div>

          <div className="terms-section">
            <h2>10. Contact</h2>

            <p>
              If you have questions regarding these Terms of Service,
              please contact the Eventora support team.
            </p>
          </div>

        </section>

      </main>
    </div>
  );
};

export default TermsOfService;