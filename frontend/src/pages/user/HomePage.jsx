import React, { useState, useEffect } from 'react';
import MainLayout from '../../layouts/user/MainLayout';
import EventCard from '../../components/user/EventCard';
import { getFeaturedEvents } from '../../services/api';
import RecommendedEvents from '../../components/user/interests/RecommendedEvents';

const HomePage = ({ onNavigate }) => {
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const data = await getFeaturedEvents(6);

        // Map backend API schema to match EventCard expected props
        const formattedEvents = data.map((event) => {
          // Format date and time display
          let formattedDate = 'TBD';
          if (event.start_datetime) {
            const dateObj = new Date(event.start_datetime);
            formattedDate = dateObj.toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            }) + ' • ' + dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          }

          // Build absolute image URL for backend uploaded banners
          let imageUrl = 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80';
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
            price: event.is_paid ? `${event.currency || 'INR'} ${event.price}` : 'Free',
          };
        });

        setFeaturedEvents(formattedEvents);
      } catch (err) {
        console.error('Error fetching featured events:', err);
        setError('Failed to load featured events.');
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  return (
    <MainLayout activePage="home" onNavigate={onNavigate}>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1>
            Plan, Book & Celebrate
            <br />
            Your Perfect Event
          </h1>
          <p>From weddings to corporate events, find the best experiences all in one place</p>

          {/* Search Box */}
          <div className="hero-search-box">
            <input
              type="text"
              placeholder="Search events, venues, or categories..."
            />
            <button className="search-submit-btn">Search</button>
          </div>
        </div>
      </section>
      <RecommendedEvents />

      {/* Featured Events Section */}
      <section className="section-container">
        <div className="section-header">
          <h2>Featured Events</h2>
          <button className="view-all-link" onClick={() => onNavigate('events')}>
            View All →
          </button>
        </div>

        {loading ? (
          <p style={{ textAlign: 'center', padding: '20px' }}>Loading featured events...</p>
        ) : error ? (
          <p style={{ textAlign: 'center', color: 'red', padding: '20px' }}>{error}</p>
        ) : featuredEvents.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '20px' }}>No featured events found.</p>
        ) : (
          <div className="events-grid">
            {featuredEvents.map((event) => (
              <EventCard
                key={event.id}
                {...event}
                onRegister={(eventId) => {
                  onNavigate('register', eventId);
                }}
              />
            ))}
          </div>
        )}
      </section>

      {/* Why Choose Eventora Section */}
      <section className="why-choose-section">
        <div className="section-container">
          <h2>Why Choose Eventora?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <span className="feature-icon">📑</span>
              <div>
                <h4>Easy Booking</h4>
                <p>Book events in minutes</p>
              </div>
            </div>

            <div className="feature-card">
              <span className="feature-icon">🛍️</span>
              <div>
                <h4>Secure Payments</h4>
                <p>Safe & trusted</p>
              </div>
            </div>

            <div className="feature-card">
              <span className="feature-icon">🔔</span>
              <div>
                <h4>Event Updates</h4>
                <p>Get latest notifications</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
};

export default HomePage;