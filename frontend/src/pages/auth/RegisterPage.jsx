import React from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../../layouts/AuthLayout';
import RegisterForm from '../../components/auth/RegisterForm';

const RegisterPage = () => {
  const navigate = useNavigate();

  return (
    <AuthLayout
      bannerTitle="Join Eventora"
      bannerDescription="Create your account and be a part of amazing events."
      bannerType="register"
    >
      <RegisterForm
        onSwitchToLogin={() => navigate('/login')}
      />
    </AuthLayout>
  );
};

export default RegisterPage;