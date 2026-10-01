import React from 'react';
import MainLayout from '../../layouts/user/MainLayout';

const EventsPage = ({ onNavigate }) => {
  return (
    <MainLayout activePage="events" onNavigate={onNavigate}>
      <div className="section-container" style={{ padding: '60px 20px', minHeight: '60vh' }}>
        <h2>All Events</h2>
        <p>This sub-page shares the exact same Master Header and Footer layout!</p>
      </div>
    </MainLayout>
  );
};

export default EventsPage;