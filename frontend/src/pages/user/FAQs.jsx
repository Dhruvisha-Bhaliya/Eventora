import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../styles/user/FAQs.css';
import SupportHeader from '../../components/user/SupportHeader';

const FAQs = () => {
  const navigate = useNavigate();

  const [activeCategory, setActiveCategory] = useState('General');
  const [openQuestion, setOpenQuestion] = useState(null);

  const categories = [
    'General',
    'Registration',
    'Payments',
    'Tickets',
    'Events',
    'Account',
  ];

  const faqData = {
    General: [
      {
        question: 'What is Eventora?',
        answer:
          'Eventora is an event discovery and registration platform that helps attendees discover events, register online, manage their bookings, and access event information from one place.',
      },
      {
        question: 'Is Eventora free to use?',
        answer:
          'Creating an Eventora account and browsing events is free. Individual events may be free or paid depending on the organizer.',
      },
      {
        question: 'How do I find an event?',
        answer:
          'Visit the Events page to browse available events. You can explore event information such as dates, locations, categories, pricing, speakers, and schedules.',
      },
      {
        question: 'Do I need an account to register?',
        answer:
          'Yes. You need to be logged in to your Eventora account before completing an event registration.',
      },
    ],

    Registration: [
      {
        question: 'How do I register for an event?',
        answer:
          'Open the event you are interested in, select Register Now, complete the registration form, and submit your details. If the event is paid, you will be directed to the payment process.',
      },
      {
        question: 'Can I register for multiple events?',
        answer:
          'Yes. You can register for multiple events as long as registration is available for each event.',
      },
      {
        question: 'How do I know if my registration was successful?',
        answer:
          'After successful registration, your registration status will be updated in your account. You can also check My Registration to view your booking details.',
      },
      {
        question: 'Can I cancel my registration?',
        answer:
          'Cancellation depends on the event organizer and the event cancellation policy. If cancellation is available, you can contact Eventora support for assistance.',
      },
    ],

    Payments: [
      {
        question: 'What payment methods are supported?',
        answer:
          'Available payment methods depend on the payment gateway configured for the event. The available options will be displayed during checkout.',
      },
      {
        question: 'My payment failed. What should I do?',
        answer:
          'First, check your internet connection and try again. If the amount was deducted but your registration was not confirmed, contact Eventora support with your payment details.',
      },
      {
        question: 'I was charged but my registration is still pending.',
        answer:
          'Payment verification can sometimes take a short amount of time. Check your registration status again. If it remains pending, contact our support team.',
      },
      {
        question: 'How do refunds work?',
        answer:
          'Refund eligibility depends on the event cancellation and refund policy. Contact support if you believe you are eligible for a refund.',
      },
    ],

    Tickets: [
      {
        question: 'Where can I find my ticket?',
        answer:
          'Once your registration is confirmed, your ticket can be accessed from your registration or ticket section in Eventora.',
      },
      {
        question: 'Do I need to print my ticket?',
        answer:
          'A digital ticket is generally sufficient. However, follow any specific instructions provided by the event organizer.',
      },
      {
        question: 'What happens if I lose my ticket?',
        answer:
          'You can access your registration and ticket again from your Eventora account. If you cannot access it, contact support.',
      },
      {
        question: 'Can someone else use my ticket?',
        answer:
          'Tickets are generally connected to the registered attendee. Contact the event organizer or Eventora support if you need to transfer a registration.',
      },
    ],

    Events: [
      {
        question: 'Where can I find the event location?',
        answer:
          'The event page contains venue and location information whenever it is provided by the organizer.',
      },
      {
        question: 'Can event details change?',
        answer:
          'Yes. Organizers may update event schedules, locations, speakers, or other details. Check the event page for the latest information.',
      },
      {
        question: 'How do I see the event schedule?',
        answer:
          'If the organizer has published a schedule, it will be available on the event information or registration page.',
      },
      {
        question: 'What if an event is cancelled?',
        answer:
          'If an event is cancelled, attendees should follow the cancellation information provided by the organizer. Contact support if you need assistance with your registration.',
      },
    ],

    Account: [
      {
        question: 'How do I update my profile?',
        answer:
          'Open your Profile page after logging in. You can update the profile information available to your account.',
      },
      {
        question: 'I forgot my password. What should I do?',
        answer:
          'Use the password recovery option on the login page if available. If you still cannot access your account, contact support.',
      },
      {
        question: 'Can I change my email address?',
        answer:
          'Email changes depend on your account settings. If the option is unavailable, contact Eventora support for assistance.',
      },
      {
        question: 'How can I contact Eventora?',
        answer:
          'Visit our Contact page to send a support request or find our available contact information.',
      },
    ],
  };

  const questions = faqData[activeCategory];

  const toggleQuestion = (index) => {
    setOpenQuestion(
      openQuestion === index ? null : index
    );
  };

  return (
    <div className="faq-page">
        <SupportHeader/>
      {/* Hero */}
      <section className="faq-hero">

        <div className="faq-hero-content">

          <span className="faq-eyebrow">
            EVENTORA HELP
          </span>

          <h1>
            Frequently Asked
            <span> Questions</span>
          </h1>

          <p>
            Find quick answers to common questions about
            Eventora, registrations, payments, tickets, and events.
          </p>

        </div>

      </section>


      {/* FAQ Content */}
      <section className="faq-content">

        <div className="faq-heading">
          <span>FAQ</span>

          <h2>
            Everything you need to know
          </h2>

          <p>
            Browse questions by category to quickly find the
            information you're looking for.
          </p>
        </div>


        {/* Categories */}
        <div className="faq-categories">

          {categories.map((category) => (
            <button
              type="button"
              key={category}
              className={
                activeCategory === category
                  ? 'faq-category active'
                  : 'faq-category'
              }
              onClick={() => {
                setActiveCategory(category);
                setOpenQuestion(null);
              }}
            >
              {category}
            </button>
          ))}

        </div>


        {/* Questions */}
        <div className="faq-list">

          {questions.map((item, index) => (
            <div
              className={
                openQuestion === index
                  ? 'faq-item open'
                  : 'faq-item'
              }
              key={item.question}
            >

              <button
                type="button"
                className="faq-question"
                onClick={() => toggleQuestion(index)}
              >
                <span>
                  {item.question}
                </span>

                <span className="faq-plus">
                  {openQuestion === index ? '−' : '+'}
                </span>
              </button>

              {openQuestion === index && (
                <div className="faq-answer">
                  <p>
                    {item.answer}
                  </p>
                </div>
              )}

            </div>
          ))}

        </div>

      </section>


      {/* Support CTA */}
      <section className="faq-support">

        <div className="faq-support-content">

          <div className="faq-support-icon">
            💬
          </div>

          <div className="faq-support-text">
            <span>CAN'T FIND YOUR ANSWER?</span>

            <h2>
              We're happy to help.
            </h2>

            <p>
              Our support team is ready to help you with
              questions that aren't covered here.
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

export default FAQs;