import React from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../../layouts/AuthLayout';
import LoginForm from '../../components/auth/LoginForm';

const LoginPage = () => {
  const navigate = useNavigate();

  return (
    <AuthLayout
      bannerTitle="Welcome Back!"
      bannerDescription="Login to your account to continue exploring amazing events."
      bannerType="login"
    >
      <LoginForm
        onSwitchToRegister={() => navigate('/register')}
      />
    </AuthLayout>
  );
};

export default LoginPage;