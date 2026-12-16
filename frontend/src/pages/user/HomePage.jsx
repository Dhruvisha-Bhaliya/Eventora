import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import MainLayout from '../../layouts/user/MainLayout';
import EventCard from '../../components/user/EventCard';

import RecommendedEvents from '../../components/user/interests/RecommendedEvents';
import {
  getFavouriteEvents,
  isFavourite,
  toggleFavourite,
} from '../../utils/favouriteStorage';

import {
  getFeaturedEvents,
  getMyRegistration,
  getAuthToken,
  getMyProfile
} from '../../services/api';

const HomePage = () => {
  const navigate = useNavigate();

  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [registeredEventIds, setRegisteredEventIds] = useState(new Set());
  const [favouriteEventIds, setFavouriteEventIds] = useState(new Set());
  const [currentUser, setCurrentUser] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    const fetchFeaturedEvents = async () => {
      try {
        setLoading(true);
        setError(null);

        // --------------------------------------------------
        // 1. Fetch featured events
        // --------------------------------------------------
        const data = await getFeaturedEvents(6);

        // --------------------------------------------------
        // 2. Format events for EventCard
        // --------------------------------------------------
        const formattedEvents = data.map((event) => {
          let formattedDate = 'TBD';

          if (event.start_datetime) {
            const dateObj = new Date(event.start_datetime);

            formattedDate =
              dateObj.toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              }) +
              ' • ' +
              dateObj.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              });
          }

          // Default event image
          let imageUrl =
            'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80';

          // Backend banner image
          if (event.banner_url) {
            imageUrl = event.banner_url.startsWith('http')
              ? event.banner_url
              : `http://localhost:8000/${event.banner_url.replace(/^\/+/, '')}`;
          }

          return {
            id: event.event_id,
            title: event.title,
            date: formattedDate,
            location: event.venue_name || event.address || 'Online',
            category: event.category_name || 'General',
            categoryColor: 'orange',
            image: imageUrl,
            price: event.is_paid
              ? `${event.currency || 'INR'} ${event.price}`
              : 'Free',
            endDate: event.end_datetime,
          };
        });

        setFeaturedEvents(formattedEvents);
       let loggedInUser = null;

        try {
        const token = getAuthToken();

        if (token) {
            loggedInUser = await getMyProfile();
            setCurrentUser(loggedInUser);

            const favouriteIds = new Set(
            getFavouriteEvents(loggedInUser.user_id).map(
                (event) => event.id
            )
            );

            setFavouriteEventIds(favouriteIds);
        } else {
            setCurrentUser(null);
            setFavouriteEventIds(new Set());
        }
        } catch (userError) {
        console.error('Could not load current user:', userError);
        setCurrentUser(null);
        setFavouriteEventIds(new Set());
        }
        // --------------------------------------------------
        // 3. Check login status
        // --------------------------------------------------
        const token = getAuthToken();

        // If user is not logged in, nobody can be registered
        if (!token) {
          setRegisteredEventIds(new Set());
          return;
        }

        // --------------------------------------------------
        // 4. Check registration status for each event
        // --------------------------------------------------
        const registeredIds = new Set();

        await Promise.all(
          formattedEvents.map(async (event) => {
            try {
              const registration = await getMyRegistration(event.id);

              if (registration?.registered === true) {
                registeredIds.add(event.id);
              }
            } catch (registrationError) {
              // Ignore registration errors for individual events.
              // The event card will simply show "Register Now".
              console.error(
                `Could not check registration for event ${event.id}:`,
                registrationError
              );
            }
          })
        );

        setRegisteredEventIds(registeredIds);
      } catch (err) {
        console.error('Error fetching featured events:', err);
        setError('Failed to load featured events.');
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedEvents();
  }, []);


  useEffect(() => {
  const handleAuthChange = () => {
    const token = getAuthToken();

    if (!token) {
      // Clear all registered event states immediately
      setRegisteredEventIds(new Set());
    }
  };

  window.addEventListener('authChange', handleAuthChange);

  return () => {
    window.removeEventListener('authChange', handleAuthChange);
  };
}, []);
  // --------------------------------------------------
  // Handle Register / Already Registered button
  // --------------------------------------------------
  const handleRegister = (eventId) => {
    const isRegistered = registeredEventIds.has(eventId);

    // Already registered → don't open registration page
    if (isRegistered) {
      return;
    }

    // Not registered → open registration page
    navigate(`/events/${eventId}/register`);
  };

    const handleFavourite = (event) => {
        if (!currentUser) {
            return;
        }

        const nowFavourite = toggleFavourite(
            event,
            currentUser.user_id
        );

        setFavouriteEventIds((previous) => {
            const updated = new Set(previous);

            if (nowFavourite) {
            updated.add(event.id);
            } else {
            updated.delete(event.id);
            }

            return updated;
        });
    };

    // Search featured events
const filteredFeaturedEvents = featuredEvents.filter((event) => {
    const query = searchText.toLowerCase().trim();

    if (!query) {
        return true;
    }

    return (
        event.title?.toLowerCase().includes(query) ||
        event.location?.toLowerCase().includes(query) ||
        event.category?.toLowerCase().includes(query)
    );
});
  return (
    <MainLayout
      activePage="home"
      onNavigate={(path) => navigate(`/${path}`)}
    >

{/* ==================================================
    ENHANCED HERO SECTION
================================================== */}
<section className="hero-section">
  <div className="hero-overlay"></div>

  <div className="hero-content">
    <div className="hero-eyebrow">
      <span className="hero-eyebrow-dot"></span>
      DISCOVER • CONNECT • EXPERIENCE
    </div>

    <h1>
      Find Events That
      <br />
      <span>Bring People Together.</span>
    </h1>

    <p className="hero-description">
      Discover exciting events, connect with amazing people,
      and create unforgettable experiences — all in one place.
    </p>

   <div className="hero-search-box">
    <span className="hero-search-icon">⌕</span>

    <input
        type="text"
        placeholder="Search events, venues, or categories..."
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
    />

    {searchText && (
        <button
            type="button"
            onClick={() => setSearchText('')}
        >
            ✕
        </button>
    )}
</div>
  </div>
</section>

      {/* ==================================================
          RECOMMENDED EVENTS
      ================================================== */}
      <RecommendedEvents />

      {/* ==================================================
          FEATURED EVENTS
      ================================================== */}
      <section className="section-container">
        <div className="section-header">
          <h2>Featured Events</h2>

          <button
            className="view-all-link"
            onClick={() => navigate('/events')}
          >
            View All →
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <p
            style={{
              textAlign: 'center',
              padding: '20px',
            }}
          >
            Loading featured events...
          </p>
        )}

        {/* Error */}
        {!loading && error && (
          <p
            style={{
              textAlign: 'center',
              color: 'red',
              padding: '20px',
            }}
          >
            {error}
          </p>
        )}

        {/* No Events */}
        {!loading && !error && featuredEvents.length === 0 && (
          <p
            style={{
              textAlign: 'center',
              padding: '20px',
            }}
          >
            No featured events found.
          </p>
        )}

        {/* Filtered Events */}
{!loading && !error && filteredFeaturedEvents.length > 0 && (
    <div className="events-grid">
        {filteredFeaturedEvents.map((event) => (
            <EventCard
                key={event.id}
                {...event}
                isRegistered={registeredEventIds.has(event.id)}
                onRegister={handleRegister}
                isFavourite={favouriteEventIds.has(event.id)}
                onFavourite={handleFavourite}
            />
        ))}
    </div>
)}

{/* No Matching Events */}
{!loading && !error && filteredFeaturedEvents.length === 0 && (
    <p style={{ textAlign: 'center', padding: '20px' }}>
        No matching events found.
    </p>
)}
      </section>

      {/* ==================================================
    WHY CHOOSE EVENTORA
================================================== */}
<section className="why-choose-section">
  <div className="section-container">

    {/* Section Header */}
    <div className="why-choose-header">
      <span className="section-eyebrow">WHY EVENTORA?</span>

      <h2>
        Everything You Need to Make
        <span> Every Event Special</span>
      </h2>

      <p>
        Eventora brings events, experiences, registrations, and
        communities together in one simple platform. Whether you're
        attending an event or organizing one, we've got you covered.
      </p>
    </div>

    {/* Main Features */}
    <div className="features-grid">

      {/* Feature 1 */}
      <div className="feature-card">
        <div className="feature-icon-wrapper">
          <span className="feature-icon">🎟️</span>
        </div>

        <div className="feature-content">
          <h3>Easy Event Registration</h3>

          <p>
            Discover events and register in just a few clicks.
            No complicated forms or unnecessary steps.
          </p>

          <span className="feature-link">
            Register effortlessly →
          </span>
        </div>
      </div>

      {/* Feature 2 */}
      <div className="feature-card">
        <div className="feature-icon-wrapper">
          <span className="feature-icon">💳</span>
        </div>

        <div className="feature-content">
          <h3>Secure Payments</h3>

          <p>
            Make payments with confidence using a secure and
            reliable checkout experience.
          </p>

          <span className="feature-link">
            Safe & secure →
          </span>
        </div>
      </div>

      {/* Feature 3 */}
      <div className="feature-card">
        <div className="feature-icon-wrapper">
          <span className="feature-icon">📅</span>
        </div>

        <div className="feature-content">
          <h3>Discover Great Events</h3>

          <p>
            Find conferences, workshops, concerts, celebrations,
            and other experiences that match your interests.
          </p>

          <span className="feature-link">
            Explore events →
          </span>
        </div>
      </div>

      {/* Feature 4 */}
      <div className="feature-card">
        <div className="feature-icon-wrapper">
          <span className="feature-icon">🔔</span>
        </div>

        <div className="feature-content">
          <h3>Stay Updated</h3>

          <p>
            Keep track of registrations, event schedules, updates,
            reminders, and important announcements.
          </p>

          <span className="feature-link">
            Never miss an update →
          </span>
        </div>
      </div>

      {/* Feature 5 */}
      <div className="feature-card">
        <div className="feature-icon-wrapper">
          <span className="feature-icon">📍</span>
        </div>

        <div className="feature-content">
          <h3>Find Event Locations</h3>

          <p>
            Get venue details, addresses, schedules, and location
            information before you arrive.
          </p>

          <span className="feature-link">
            Plan your visit →
          </span>
        </div>
      </div>

      {/* Feature 6 */}
      <div className="feature-card">
        <div className="feature-icon-wrapper">
          <span className="feature-icon">🤝</span>
        </div>

        <div className="feature-content">
          <h3>Connect & Experience</h3>

          <p>
            Meet speakers, discover communities, and create
            meaningful connections through events.
          </p>

          <span className="feature-link">
            Start connecting →
          </span>
        </div>
      </div>

    </div>

    {/* Trust / Statistics Section */}
    <div className="eventora-trust-section">

      <div className="trust-content">
        <span className="section-eyebrow">BUILT FOR EVENTS</span>

        <h3>
          Your Event Journey,
          <span> Simplified.</span>
        </h3>

        <p>
          From discovering an event to walking through the venue
          doors, Eventora keeps everything organized in one place.
        </p>

        <button
          className="trust-cta-btn"
          onClick={() => navigate('/events')}
        >
          Explore Events →
        </button>
      </div>

      <div className="trust-stats">

        <div className="trust-stat">
          <strong>100+</strong>
          <span>Events</span>
        </div>

        <div className="trust-stat">
          <strong>10K+</strong>
          <span>Attendees</span>
        </div>

        <div className="trust-stat">
          <strong>50+</strong>
          <span>Organizers</span>
        </div>

        <div className="trust-stat">
          <strong>99%</strong>
          <span>Happy Users</span>
        </div>

      </div>

    </div>

    {/* Bottom CTA */}
    <div className="eventora-bottom-cta">

      <div>
        <h3>Ready to discover your next experience?</h3>

        <p>
          Explore exciting events and find something worth
          experiencing.
        </p>
      </div>

      <button
        className="eventora-cta-btn"
        onClick={() => navigate('/events')}
      >
        Browse All Events →
      </button>

    </div>

  </div>
</section>
    </MainLayout>
  );
};

export default HomePage;