import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/user/HomePage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import EventsPage from './pages/user/EventPage';
import ProfilePage from './pages/user/ProfilePage';

import AdminLayout from './layouts/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import ManageEvents from './pages/admin/ManageEvents';
import Participants from './pages/admin/Participants';
import Attendance from './pages/admin/Attendance';
import Notifications from './pages/admin/Notifications';
import Reports from './pages/admin/Reports';
import AdminProfile from './pages/admin/Profile';


function App() {
  return (
    <Routes>
        {/* User Roles */}
      <Route path="/" element={<HomePage />} />
      <Route path="/events" element={<EventsPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="*" element={<HomePage />} />

      {/* Admin Roles */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="events" element={<ManageEvents />} />
        <Route path="participants" element={<Participants />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="reports" element={<Reports />} />
        <Route path="profile" element={<AdminProfile />} />
      </Route>
    </Routes>
  );
}

export default App;