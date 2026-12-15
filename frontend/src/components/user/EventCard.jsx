import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import '../../styles/user/MainLayout.css';

const EventCard = ({
  id,
  image,
  title,
  date,
  endDate,
  location,
  category,
  categoryColor,
  price,
  isRegistered = false,
  isFavourite,
  onFavourite,
  end_datetime,
}) => {

  const navigate = useNavigate();
  const [currentTime] = useState(() => Date.now());

  const eventEndTime = new Date(endDate || end_datetime).getTime();
  const isEventEnded = Number.isFinite(eventEndTime) && currentTime >= eventEndTime;

  const handleRegister = () => {
    navigate(`/events/${id}/register`);
  };


  return (
    <div className="event-card">

      <div className="card-image-wrapper">

        <img
          src={image}
          alt={title}
          className="card-image"
        />

        <button
          type="button"
          className="favorite-btn"
          onClick={(e) => {
            e.stopPropagation();
            onFavourite({
              id,
              title,
              date,
              location,
              category,
              categoryColor,
              image,
              price,
              endDate,
            });
          }}
          aria-label={
            isFavourite
              ? 'Remove from favourites'
              : 'Add to favourites'
          }
          style={{
            color: isFavourite ? '#dc2626' : '#475569',
          }}
        >
          {isFavourite ? '♥' : '♡'}
        </button>


      </div>


      <div className="card-body">

        <h3 className="card-title">
          {title}
        </h3>

        <p className="card-info">
          📅 {date}
        </p>

        <p className="card-info">
          📍 {location}
        </p>


        <div className="card-badge-wrapper">
          <span
            className={`badge badge-${categoryColor}`}
          >
            {category}
          </span>
        </div>


        {price && (
          <p className="card-info">
            💰 {price}
          </p>
        )}


        <button
            type="button"
            className={`register-event-btn ${
                isEventEnded
                ? 'event-ended'
                : isRegistered
                ? 'is-registered'
                : ''
            }`}
            onClick={handleRegister}
            >
            {isEventEnded && isRegistered ? (
              <>
                <span className="event-status-registered">✓ Registered</span>
                <span className="event-status-ended">Event Ended</span>
              </>
            ) : isEventEnded ? (
              'Event Ended'
            ) : isRegistered ? (
              '✓ Registered'
            ) : (
              'Register Now'
            )}
        </button>

      </div>

    </div>
  );
};

export default EventCard;