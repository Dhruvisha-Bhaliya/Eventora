import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import MainLayout from '../../layouts/user/MainLayout';
import EventCard from '../../components/user/EventCard';

import {
  getFavouriteEvents,
  toggleFavourite,
} from '../../utils/favouriteStorage';

import {
  getMyProfile,
} from '../../services/api';

const Favourite = () => {
  const navigate = useNavigate();

  const [favouriteEvents, setFavouriteEvents] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  const loadFavourites = (userId) => {
    if (!userId) {
      setFavouriteEvents([]);
      return;
    }

    setFavouriteEvents(
      getFavouriteEvents(userId)
    );
  };

  useEffect(() => {
    const loadUserAndFavourites = async () => {
      try {
        const user = await getMyProfile();

        setCurrentUser(user);

        loadFavourites(user.user_id);
      } catch (error) {
        console.error(
          'Failed to load logged-in user:',
          error
        );

        setCurrentUser(null);
        setFavouriteEvents([]);
      }
    };

    loadUserAndFavourites();

    const handleFavouriteChange = () => {
      if (currentUser?.user_id) {
        loadFavourites(currentUser.user_id);
      }
    };

    window.addEventListener(
      'favouriteChange',
      handleFavouriteChange
    );

    return () => {
      window.removeEventListener(
        'favouriteChange',
        handleFavouriteChange
      );
    };
  }, [currentUser?.user_id]);

  const handleFavourite = (event) => {
    if (!currentUser?.user_id) {
      return;
    }

    toggleFavourite(
      event,
      currentUser.user_id
    );

    loadFavourites(
      currentUser.user_id
    );
  };

  const handleRegister = (eventId) => {
    navigate(`/events/${eventId}/register`);
  };

  return (
    <MainLayout
      activePage="favourite"
      onNavigate={(path) => navigate(`/${path}`)}
    >
      <section className="section-container favourite-page">

        <div className="section-header">
          <div>
            <h2>Favourite Events</h2>

            <p className="favourite-subtitle">
              Events you saved for later
            </p>
          </div>
        </div>

        {favouriteEvents.length === 0 ? (
          <div className="favourite-empty">

            <div className="favourite-empty-icon">
              ♡
            </div>

            <h3>
              No Favourite Events Yet
            </h3>

            <p>
              When you like an event,
              it will appear here.
            </p>

            <button
              type="button"
              className="eventora-cta-btn"
              onClick={() => navigate('/events')}
            >
              Explore Events →
            </button>

          </div>
        ) : (
          <div className="events-grid">

            {favouriteEvents.map((event) => (
              <EventCard
                key={event.id}
                {...event}

                isFavourite={true}

                onFavourite={
                  handleFavourite
                }

                isRegistered={false}

                onRegister={
                  handleRegister
                }
              />
            ))}

          </div>
        )}

      </section>
    </MainLayout>
  );
};

export default Favourite;
