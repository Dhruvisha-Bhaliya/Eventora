import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../styles/user/EventSupport.css';
import SupportHeader from '../../components/user/SupportHeader';

const EventSupport = () => {
  const navigate = useNavigate();

  const [issueType, setIssueType] = useState('');
  const [eventId, setEventId] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const supportOptions = [
    {
      icon: '🎟️',
      title: 'Registration Issue',
      description:
        'Having trouble registering for an event or completing the registration form?',
    },
    {
      icon: '💳',
      title: 'Payment Issue',
      description:
        'Payment failed, payment is pending, or money was deducted from your account?',
    },
    {
      icon: '📍',
      title: 'Venue & Location',
      description:
        'Need help finding the event venue, address, or location information?',
    },
    {
      icon: '📅',
      title: 'Schedule & Sessions',
      description:
        'Questions about event timing, sessions, speakers, or schedule changes?',
    },
    {
      icon: '🎫',
      title: 'Ticket & Check-in',
      description:
        'Problems accessing your ticket, QR code, or checking in at the event?',
    },
    {
      icon: '⚠️',
      title: 'Other Event Issue',
      description:
        'Something else went wrong with your event experience?',
    },
  ];

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!issueType || !message.trim()) {
      return;
    }

    setSubmitted(true);
  };

  return (
    <div className="event-support-page">
        <SupportHeader/>
      {/* Hero */}
      <section className="event-support-hero">

        <div className="event-support-hero-content">

          <span>
            EVENTORA EVENT SUPPORT
          </span>

          <h1>
            We're here to make your
            <strong> event experience better.</strong>
          </h1>

          <p>
            Whether you have a registration problem, payment issue,
            ticket question, or event-related concern, we're here to help.
          </p>

        </div>

      </section>


      {/* Support Options */}
      <section className="event-support-content">

        <div className="event-support-heading">

          <span>HOW CAN WE HELP?</span>

          <h2>
            Select an issue
          </h2>

          <p>
            Choose the area that best describes your problem.
          </p>

        </div>


        <div className="support-options-grid">

          {supportOptions.map((option) => (
            <button
              type="button"
              key={option.title}
              className={
                issueType === option.title
                  ? 'support-option active'
                  : 'support-option'
              }
              onClick={() => {
                setIssueType(option.title);
                setSubmitted(false);
              }}
            >
              <div className="support-option-icon">
                {option.icon}
              </div>

              <div>
                <h3>{option.title}</h3>

                <p>
                  {option.description}
                </p>
              </div>

              <span className="support-option-arrow">
                →
              </span>
            </button>
          ))}

        </div>


        {/* Support Form */}
        <div className="event-support-form-section">

          <div className="support-form-intro">

            <span>
              SEND US A REQUEST
            </span>

            <h2>
              Tell us what happened
            </h2>

            <p>
              Provide as much information as possible so our
              support team can understand and resolve your issue.
            </p>

          </div>


          {!submitted ? (
            <form
              className="event-support-form"
              onSubmit={handleSubmit}
            >

              <div className="support-form-row">

                <div className="support-form-group">

                  <label>
                    Issue Type
                  </label>

                  <select
                    value={issueType}
                    onChange={(e) => setIssueType(e.target.value)}
                    required
                  >
                    <option value="">
                      Select an issue
                    </option>

                    {supportOptions.map((option) => (
                      <option
                        key={option.title}
                        value={option.title}
                      >
                        {option.title}
                      </option>
                    ))}
                  </select>

                </div>


                <div className="support-form-group">

                  <label>
                    Event ID
                  </label>

                  <input
                    type="text"
                    placeholder="Enter event ID if available"
                    value={eventId}
                    onChange={(e) => setEventId(e.target.value)}
                  />

                </div>

              </div>


              <div className="support-form-group">

                <label>
                  Describe your issue
                </label>

                <textarea
                  rows="7"
                  placeholder="Please explain what happened..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                />

              </div>


              <div className="support-form-actions">

                <button
                  type="button"
                  className="support-cancel-btn"
                  onClick={() => navigate('/events')}
                >
                  Back to Events
                </button>

                <button
                  type="submit"
                  className="support-submit-btn"
                >
                  Submit Support Request
                  <span>→</span>
                </button>

              </div>

            </form>
          ) : (
            <div className="support-success">

              <div className="support-success-icon">
                ✓
              </div>

              <h2>
                Request received!
              </h2>

              <p>
                Thank you for contacting Eventora support.
                Our team will review your request and get back
                to you as soon as possible.
              </p>

              <div className="support-success-actions">

                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setIssueType('');
                    setEventId('');
                    setMessage('');
                  }}
                >
                  Submit Another Request
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/events')}
                >
                  Browse Events
                </button>

              </div>

            </div>
          )}

        </div>

      </section>


      {/* Bottom CTA */}
      <section className="event-support-bottom">

        <h2>
          Looking for general help?
        </h2>

        <p>
          Browse our Help Center or check our frequently asked questions.
        </p>

        <div>

          <button
            type="button"
            onClick={() => navigate('/help-center')}
          >
            Help Center
          </button>

          <button
            type="button"
            onClick={() => navigate('/faqs')}
          >
            FAQs
          </button>

        </div>

      </section>

    </div>
  );
};

export default EventSupport;