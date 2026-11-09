import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../styles/user/HelpCenter.css';
import SupportHeader from '../../components/user/SupportHeader';

const HelpCenter = () => {
  const navigate = useNavigate();

  const [search, setSearch] = useState('');

  const helpCategories = [
    {
      icon: '🎟️',
      title: 'Registration & Tickets',
      description:
        'Learn how to register for events, access tickets, and manage your bookings.',
      topics: [
        'How do I register for an event?',
        'Where can I find my ticket?',
        'Can I cancel my registration?',
      ],
    },
    {
      icon: '💳',
      title: 'Payments',
      description:
        'Get help with payments, failed transactions, refunds, and payment status.',
      topics: [
        'My payment failed',
        'How do refunds work?',
        'Payment was deducted but registration failed',
      ],
    },
    {
      icon: '👤',
      title: 'Account & Profile',
      description:
        'Manage your Eventora account, profile information, and preferences.',
      topics: [
        'How do I update my profile?',
        'I forgot my password',
        'How do I change my account details?',
      ],
    },
    {
      icon: '📅',
      title: 'Events',
      description:
        'Find answers about discovering events, schedules, venues, and event information.',
      topics: [
        'How do I find an event?',
        'Where can I see the event schedule?',
        'How do I find the event location?',
      ],
    },
    {
      icon: '📱',
      title: 'Event Check-in',
      description:
        'Learn about event check-in, attendance, tickets, and QR codes.',
      topics: [
        'How do I check in?',
        'Where is my QR code?',
        'What should I bring to the event?',
      ],
    },
    {
      icon: '🛠️',
      title: 'Technical Support',
      description:
        'Having trouble using Eventora? Find solutions to common technical problems.',
      topics: [
        'The website is not loading',
        'I cannot access my account',
        'My ticket is not showing',
      ],
    },
  ];

  const filteredCategories = helpCategories.filter((category) => {
    const searchText = search.toLowerCase();

    return (
      category.title.toLowerCase().includes(searchText) ||
      category.description.toLowerCase().includes(searchText) ||
      category.topics.some((topic) =>
        topic.toLowerCase().includes(searchText)
      )
    );
  });

  return (
    <div className="help-center-page">
    <SupportHeader />
      {/* Hero */}
      <section className="help-hero">

        <div className="help-hero-content">

          <span className="help-eyebrow">
            EVENTORA SUPPORT
          </span>

          <h1>
            How can we
            <span> help you?</span>
          </h1>

          <p>
            Find answers, explore helpful resources, and get support
            whenever you need it.
          </p>

          <div className="help-search">
            <span className="help-search-icon">⌕</span>

            <input
              type="text"
              placeholder="Search for help..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

        </div>

      </section>


      {/* Categories */}
      <section className="help-content">

        <div className="help-section-heading">
          <span>HELP CENTER</span>

          <h2>
            What can we help you with?
          </h2>

          <p>
            Choose a category to find answers and helpful information.
          </p>
        </div>


        <div className="help-category-grid">

          {filteredCategories.length > 0 ? (
            filteredCategories.map((category) => (
              <div
                className="help-category-card"
                key={category.title}
              >
                <div className="help-category-icon">
                  {category.icon}
                </div>

                <h3>{category.title}</h3>

                <p>{category.description}</p>

                <ul>
                  {category.topics.map((topic) => (
                    <li key={topic}>
                      <span>›</span>
                      {topic}
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                >
                  Get Help
                  <span>→</span>
                </button>
              </div>
            ))
          ) : (
            <div className="help-no-results">
              <div>🔎</div>

              <h3>
                No results found
              </h3>

              <p>
                We couldn't find anything matching your search.
                Try another keyword or contact our support team.
              </p>

              <button
                type="button"
                onClick={() => navigate('/contact')}
              >
                Contact Support
              </button>
            </div>
          )}

        </div>

      </section>


      {/* Quick Help */}
      <section className="quick-help-section">

        <div className="quick-help-content">

          <div>
            <span className="quick-help-label">
              STILL NEED HELP?
            </span>

            <h2>
              Our support team is here for you.
            </h2>

            <p>
              Can't find what you're looking for?
              Send us a message and our team will help you
              as soon as possible.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/contact')}
          >
            Contact Support
            <span>→</span>
          </button>

        </div>

      </section>

    </div>
  );
};

export default HelpCenter;