import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import '../../../styles/user/Interests.css';
import {
  getAuthToken,
  getCurrentUser,
  getMyInterests,
  getRecommendedEvents,
} from '../../../services/api';

const FALLBACK =
  'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80';

const imageUrl = (u) =>
  !u ? FALLBACK : u.startsWith('http') ? u : `http://localhost:8000/${u.replace(/^\/+/, '')}`;

const shortDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : 'TBD';

const RecommendedEvents = () => {
  const [visible, setVisible] = useState(false);
  const [events, setEvents] = useState([]);
  const [hasInterests, setHasInterests] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!getAuthToken()) return;
      try {
        const user = await getCurrentUser();
        if (user.role !== 'ATTENDEE') return;

        const [recs, mine] = await Promise.all([getRecommendedEvents(4), getMyInterests()]);
        setEvents(recs);
        setHasInterests(mine.category_ids.length > 0);
        setVisible(true);
      } catch (err) {
        console.error('Recommendations error:', err);
      }
    };
    load();
  }, []);

  if (!visible) return null;

  return (
    <div className="recs-bar">
      <div className="recs-inner">
        <div className="recs-label">
          <span className="recs-star">★</span>
          <div>
            <strong>Recommended for you</strong>
            <small>Based on your interests</small>
          </div>
        </div>

        {!hasInterests ? (
          <Link to="/interests" className="recs-pick">Pick your interests →</Link>
        ) : events.length === 0 ? (
          <span className="recs-none">No matching events yet</span>
        ) : (
          <div className="recs-list">
            {events.map((e) => (
              <Link key={e.event_id} to="/recommended" className="recs-mini">
                <img src={imageUrl(e.banner_url)} alt={e.title} />
                <div className="recs-mini-text">
                  <span className="recs-mini-title">{e.title}</span>
                  <span className="recs-mini-meta">
                    {shortDate(e.start_datetime)} · {e.category_name}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {hasInterests && <Link to="/recommended" className="recs-all">See all →</Link>}
      </div>
    </div>
  );
};

export default RecommendedEvents;