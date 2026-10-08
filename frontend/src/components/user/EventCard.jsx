import React from 'react';
import { useNavigate } from 'react-router-dom';

import '../../styles/user/MainLayout.css';

const EventCard = ({
  id,
  image,
  title,
  date,
  location,
  category,
  categoryColor,
  price,
}) => {

  const navigate = useNavigate();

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
          className="favorite-btn"
          aria-label="Save Event"
        >
          ♡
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
          className="register-event-btn"
          onClick={handleRegister}
        >
          Register Now
        </button>

      </div>

    </div>
  );
};

export default EventCard;