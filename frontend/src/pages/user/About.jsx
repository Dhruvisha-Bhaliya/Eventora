import React from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/user/Header';
import '../../styles/user/About.css';

const About = () => {
  const navigate = useNavigate();

  return (
    <div className="about-page">
      <Header />

      <main>

        {/* =====================================================
            HERO SECTION
        ===================================================== */}
        <section className="about-hero">
          <div className="about-hero-container">

            <div className="about-hero-content">
              <span className="about-eyebrow">
                ABOUT EVENTORA
              </span>

              <h1>
                Bringing people together,
                <span> one event at a time.</span>
              </h1>

              <p>
                Eventora is a modern event discovery and registration
                platform designed to make finding, joining, and managing
                events simple, convenient, and enjoyable.
              </p>

              <div className="about-hero-buttons">
                <button
                  type="button"
                  className="about-primary-btn"
                  onClick={() => navigate('/events')}
                >
                  Explore Events
                  <span>→</span>
                </button>

                <button
                  type="button"
                  className="about-secondary-btn"
                  onClick={() => navigate('/contact')}
                >
                  Contact Us
                </button>
              </div>
            </div>

            <div className="about-hero-visual">

              <div className="hero-main-card">
                <div className="hero-card-top">
                  <span className="hero-card-icon">🎫</span>

                  <span className="hero-card-status">
                    EVENT READY
                  </span>
                </div>

                <h3>
                  Discover your next
                  <br />
                  great experience.
                </h3>

                <p>
                  Find events that match your interests and register
                  in just a few clicks.
                </p>

                <div className="hero-card-event">
                  <div className="hero-event-date">
                    <strong>24</strong>
                    <span>OCT</span>
                  </div>

                  <div>
                    <strong>Creative Meetup</strong>
                    <span>City Convention Center</span>
                  </div>
                </div>
              </div>

              <div className="hero-floating-card hero-floating-one">
                <span>🎟️</span>
                <div>
                  <strong>Easy Registration</strong>
                  <small>Simple & secure</small>
                </div>
              </div>

              <div className="hero-floating-card hero-floating-two">
                <span>⭐</span>
                <div>
                  <strong>Great Events</strong>
                  <small>Made for you</small>
                </div>
              </div>

            </div>

          </div>
        </section>


        {/* =====================================================
            INTRO
        ===================================================== */}
        <section className="about-intro">
          <div className="about-section-container">

            <div className="about-section-heading">
              <span className="about-small-label">
                OUR STORY
              </span>

              <h2>
                Events should be
                <span> easier to experience.</span>
              </h2>
            </div>

            <div className="about-intro-text">
              <p>
                Eventora was created with one simple idea: attending an
                event should be exciting, not complicated.
              </p>

              <p>
                From discovering the right event to completing registration
                and keeping track of your participation, Eventora brings
                everything together in one convenient place.
              </p>

              <p>
                Whether you are looking for a professional conference,
                workshop, networking opportunity, cultural experience,
                or community event, Eventora helps you find experiences
                worth remembering.
              </p>
            </div>

          </div>
        </section>


        {/* =====================================================
            STATS
        ===================================================== */}
        <section className="about-stats">
          <div className="about-section-container">

            <div className="about-stat">
              <strong>100+</strong>
              <span>Events & Experiences</span>
            </div>

            <div className="about-stat">
              <strong>1K+</strong>
              <span>Registered Participants</span>
            </div>

            <div className="about-stat">
              <strong>50+</strong>
              <span>Event Organizers</span>
            </div>

            <div className="about-stat">
              <strong>24/7</strong>
              <span>Online Access</span>
            </div>

          </div>
        </section>


        {/* =====================================================
            WHAT WE DO
        ===================================================== */}
        <section className="about-features">
          <div className="about-section-container">

            <div className="about-centered-heading">
              <span className="about-small-label">
                WHAT WE DO
              </span>

              <h2>
                Everything you need for
                <span> better events.</span>
              </h2>

              <p>
                Eventora connects event discovery, registration, and
                event management into one streamlined experience.
              </p>
            </div>

            <div className="about-feature-grid">

              <article className="about-feature-card">
                <div className="feature-icon">
                  🔎
                </div>

                <h3>Discover Events</h3>

                <p>
                  Explore a variety of events and find experiences
                  that match your interests and goals.
                </p>
              </article>

              <article className="about-feature-card">
                <div className="feature-icon">
                  🎟️
                </div>

                <h3>Easy Registration</h3>

                <p>
                  Register for events through a simple and convenient
                  registration experience.
                </p>
              </article>

              <article className="about-feature-card">
                <div className="feature-icon">
                  👤
                </div>

                <h3>Manage Your Profile</h3>

                <p>
                  Keep your profile, registrations, tickets, and event
                  information organized in one place.
                </p>
              </article>

              <article className="about-feature-card">
                <div className="feature-icon">
                  📱
                </div>

                <h3>Stay Connected</h3>

                <p>
                  Stay updated with important event information,
                  schedules, sessions, and notifications.
                </p>
              </article>

            </div>

          </div>
        </section>


        {/* =====================================================
            HOW IT WORKS
        ===================================================== */}
        <section className="about-how">
          <div className="about-section-container">

            <div className="about-centered-heading">
              <span className="about-small-label">
                HOW IT WORKS
              </span>

              <h2>
                From discovery to
                <span> participation.</span>
              </h2>

              <p>
                Getting started with Eventora is simple.
              </p>
            </div>

            <div className="about-steps">

              <div className="about-step">
                <div className="step-number">01</div>

                <div>
                  <h3>Find an Event</h3>

                  <p>
                    Browse available events and discover something
                    that interests you.
                  </p>
                </div>
              </div>

              <div className="about-step">
                <div className="step-number">02</div>

                <div>
                  <h3>Register</h3>

                  <p>
                    Complete the registration form and provide the
                    information required for the event.
                  </p>
                </div>
              </div>

              <div className="about-step">
                <div className="step-number">03</div>

                <div>
                  <h3>Get Ready</h3>

                  <p>
                    Access your registration details and keep track
                    of important event information.
                  </p>
                </div>
              </div>

              <div className="about-step">
                <div className="step-number">04</div>

                <div>
                  <h3>Enjoy the Event</h3>

                  <p>
                    Show up, connect with people, and enjoy the
                    experience.
                  </p>
                </div>
              </div>

            </div>

          </div>
        </section>


        {/* =====================================================
            MISSION
        ===================================================== */}
        <section className="about-mission">
          <div className="about-section-container">

            <div className="mission-card">

              <div className="mission-content">
                <span className="about-small-label">
                  OUR MISSION
                </span>

                <h2>
                  Make every event
                  <span> worth attending.</span>
                </h2>

                <p>
                  Our mission is to make event participation more
                  accessible, organized, and enjoyable for everyone.
                  We believe great events create meaningful connections,
                  inspire ideas, and build communities.
                </p>

                <button
                  type="button"
                  className="about-primary-btn"
                  onClick={() => navigate('/events')}
                >
                  Find Your Next Event
                  <span>→</span>
                </button>
              </div>

              <div className="mission-visual">
                <div className="mission-circle mission-circle-one">
                  🎉
                </div>

                <div className="mission-circle mission-circle-two">
                  🤝
                </div>

                <div className="mission-circle mission-circle-three">
                  💡
                </div>

                <div className="mission-center">
                  <span>🌿</span>
                  <strong>Eventora</strong>
                </div>
              </div>

            </div>

          </div>
        </section>


        {/* =====================================================
            CTA
        ===================================================== */}
        <section className="about-cta">
          <div className="about-cta-container">

            <div>
              <span className="about-small-label">
                READY TO EXPLORE?
              </span>

              <h2>
                Your next experience
                <span> is waiting.</span>
              </h2>

              <p>
                Discover events, meet new people, and create
                experiences you'll remember.
              </p>
            </div>

            <button
              type="button"
              className="about-cta-button"
              onClick={() => navigate('/events')}
            >
              Browse All Events
              <span>→</span>
            </button>

          </div>
        </section>

      </main>
    </div>
  );
};

export default About;