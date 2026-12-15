import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import MainLayout from '../../../layouts/user/MainLayout';
import EventCard from '../../../components/user/EventCard';
import '../../../styles/user/Interests.css';
import {
    getAuthToken,
    getCurrentUser,
    getInterestCategories,
    getMyInterests,
    getRecommendedEvents,
} from '../../../services/api';

const formatEvent = (event) => {
    let formattedDate = 'TBD';
    if (event.start_datetime) {
        const d = new Date(event.start_datetime);
        formattedDate =
            d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) +
            ' • ' +
            d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    let image = 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80';
    if (event.banner_url) {
        image = event.banner_url.startsWith('http')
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
        image,
        price: event.is_paid ? `${event.currency || 'INR'} ${event.price}` : 'Free',
        endDate: event.end_datetime,
    };
};

const RecommendedPage = () => {
    const navigate = useNavigate();
    const [events, setEvents] = useState([]);
    const [interestNames, setInterestNames] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            if (!getAuthToken()) {
                navigate('/login');
                return;
            }
            try {
                const user = await getCurrentUser();
                if (user.role !== 'ATTENDEE') {
                    navigate('/');
                    return;
                }
                const [recs, mine, cats] = await Promise.all([
                    getRecommendedEvents(12),
                    getMyInterests(),
                    getInterestCategories(),
                ]);
                const ids = new Set(mine.category_ids);
                setInterestNames(cats.filter((c) => ids.has(c.category_id)).map((c) => c.name));
                setEvents(recs);
            } catch (err) {
                console.error('Recommendations error:', err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [navigate]);

    return (
        <MainLayout>
            <div className="rec-section">
                <section className="section-container">
                    <div className="rec-head">
                        <div>
                            <h1 className="rec-title">Recommended for you</h1>
                            <p className="rec-sub">Events picked based on your interests</p>
                        </div>
                        <Link to="/interests" className="rec-edit-link">Edit interests →</Link>
                    </div>

                    {interestNames.length > 0 ? (
                        <div className="rec-interests">
                            <span className="rec-interests-label">Your interests:</span>
                            {interestNames.map((n) => (
                                <span key={n} className="rec-pill">{n}</span>
                            ))}
                        </div>
                    ) : (
                        !loading && (
                            <div className="rec-prompt">
                                <span>Tell us what you like to get personalized recommendations.</span>
                                <Link to="/interests">Choose interests</Link>
                            </div>
                        )
                    )}

                    {loading ? (
                        <p className="rec-empty">Loading recommendations...</p>
                    ) : events.length === 0 ? (
                        <p className="rec-empty">
                            No upcoming events in your selected interests yet.{' '}
                            <Link to="/interests">Change interests</Link>
                        </p>) : (
                        <div className="events-grid">
                            {events.map((e) => (
                                <div key={e.event_id}>
                                    <EventCard {...formatEvent(e)} />
                                    <div className="rec-reasons">
                                        {e.reasons.map((r) => (
                                            <span
                                                key={r}
                                                className={r === 'Matches your interests' ? 'rec-reason match' : 'rec-reason'}
                                            >
                                                {r === 'Matches your interests' ? '★ ' : ''}{r}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </MainLayout>
    );
};

export default RecommendedPage;