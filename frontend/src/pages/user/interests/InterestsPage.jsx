import React from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../../../layouts/user/MainLayout';
import InterestPicker from '../../../components/user/interests/InterestPicker';
import '../../../styles/user/Interests.css';

const InterestsPage = () => {
  const navigate = useNavigate();

  return (
    <MainLayout>
      <div className="int-page">
        <div className="int-card">
          <h1>What are you interested in?</h1>
          <p className="int-lead">
            Pick the categories you like and we'll recommend matching events on your home page.
          </p>
          <InterestPicker
            onSaved={() => navigate('/')}
            onCancel={() => navigate('/')}
          />
        </div>
      </div>
    </MainLayout>
  );
};

export default InterestsPage;