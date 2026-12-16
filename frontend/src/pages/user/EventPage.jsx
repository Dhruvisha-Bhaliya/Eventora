import React, { useState, useEffect } from 'react';
import MainLayout from '../../layouts/user/MainLayout';
import EventCard from '../../components/user/EventCard';
import {
  getFeaturedEvents,
  getMyRegistration,
  getAuthToken,
  getMyProfile
} from '../../services/api';
import {
  getFavouriteEvents,
  toggleFavourite,
} from '../../utils/favouriteStorage';

const EventsPage = ({ onNavigate }) => {
  const [events, setEvents] = useState([]);
  const [registeredEventIds, setRegisteredEventIds] = useState(new Set());
  const [favouriteEventIds, setFavouriteEventIds] = useState(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const fetchAllEvents = async () => {
      try {
        setLoading(true);

        // Fetch events
        const data = await getFeaturedEvents(50);

        // Map backend API schema to match EventCard expected props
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

          let imageUrl =
            'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80';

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
            description: event.description,
          };
        });

        setEvents(formattedEvents);

        const token = getAuthToken();

        if (token) {
        try {
            const user = await getMyProfile();
            setCurrentUser(user);

            const favouriteIds = new Set(
            getFavouriteEvents(user.user_id).map((event) => event.id)
            );

            setFavouriteEventIds(favouriteIds);
        } catch (error) {
            console.error('Failed to load user favourites:', error);
            setCurrentUser(null);
            setFavouriteEventIds(new Set());
        }
        } else {
        setCurrentUser(null);
        setFavouriteEventIds(new Set());
        }
        // ---------------------------------------------------------
        // Check user's registrations
        // ---------------------------------------------------------

        if (token) {
          const registeredIds = new Set();

          await Promise.all(
            formattedEvents.map(async (event) => {
              try {
                const registration = await getMyRegistration(event.id);

                if (registration?.registered === true) {
                  registeredIds.add(event.id);
                }
              } catch (registrationError) {
                // User is not registered for this event.
              }
            })
          );

          setRegisteredEventIds(registeredIds);
        } else {
          setRegisteredEventIds(new Set());
        }
      } catch (err) {
        console.error('Error fetching all events:', err);
        setError('Failed to load events.');
      } finally {
        setLoading(false);
      }
    };

    fetchAllEvents();
  }, []);

  // Extract unique categories for filter options
  const categoryOptions = Array.from(
    new Set(events.map((evt) => evt.category).filter(Boolean))
  );

  // Filter events based on search query and selected category
  const filteredEvents = events.filter((evt) => {
    const query = searchQuery.toLowerCase();

    const matchesSearch =
      (evt.title && evt.title.toLowerCase().includes(query)) ||
      (evt.location && evt.location.toLowerCase().includes(query)) ||
      (evt.category && evt.category.toLowerCase().includes(query));

    const matchesCategory =
      selectedCategory === 'All' ||
      evt.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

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

        window.dispatchEvent(new Event('favouriteChange'));
    };

  return (
    <MainLayout activePage="events" onNavigate={onNavigate}>
      <div
        className="section-container"
        style={{
          padding: '40px 20px',
          minHeight: '70vh',
        }}
      >

        {/* Header & Filter Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '2rem',
          }}
        >
          <div>
            <h2
              style={{
                fontSize: '2rem',
                margin: 0,
                color: '#111827',
              }}
            >
              All Events
            </h2>

            <p
              style={{
                color: '#6b7280',
                margin: '0.25rem 0 0 0',
              }}
            >
              Explore and book all upcoming experiences
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              gap: '1rem',
              flexWrap: 'wrap',
            }}
          >
            {/* Search Input */}
            <input
              type="text"
              placeholder="Search events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                padding: '0.6rem 1rem',
                borderRadius: '8px',
                border: '1px solid #d1d5db',
                outline: 'none',
                minWidth: '240px',
                fontSize: '0.9rem',
              }}
            />

            {/* Category Dropdown Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{
                padding: '0.6rem 1rem',
                borderRadius: '8px',
                border: '1px solid #d1d5db',
                outline: 'none',
                backgroundColor: '#fff',
                fontSize: '0.9rem',
                cursor: 'pointer',
              }}
            >
              <option value="All">All Categories</option>

              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Content Section */}
        {loading ? (
          <p
            style={{
              textAlign: 'center',
              padding: '40px',
              color: '#6b7280',
            }}
          >
            Loading events...
          </p>
        ) : error ? (
          <p
            style={{
              textAlign: 'center',
              color: '#dc2626',
              padding: '40px',
            }}
          >
            {error}
          </p>
        ) : filteredEvents.length === 0 ? (
          <p
            style={{
              textAlign: 'center',
              padding: '40px',
              color: '#6b7280',
            }}
          >
            No events found matching your search.
          </p>
        ) : (
          <div className="events-grid">
            {filteredEvents.map((event) => (
              <EventCard
                key={event.id}
                {...event}
                isRegistered={registeredEventIds.has(event.id)}
                isFavourite={favouriteEventIds.has(event.id)}
                onFavourite={handleFavourite}
              />
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default EventsPage;