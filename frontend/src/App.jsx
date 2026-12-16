import { Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/user/HomePage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import EventsPage from './pages/user/EventPage';
import ProfilePage from './pages/user/ProfilePage';
import InterestsPage from './pages/user/interests/InterestsPage';
import RecommendedPage from './pages/user/interests/RecommendedPage';
import EventRegistration from './pages/registrations/EventRegistration';

import AdminLayout from './layouts/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import ManageEvents from './pages/admin/ManageEvents';
import Participants from './pages/admin/Participants';
import Attendance from './pages/admin/Attendance';
import Notifications from './pages/admin/Notifications';
import Reports from './pages/admin/Reports';
import AdminProfile from './pages/admin/Profile';
import ManageCategories from './pages/admin/ManageCategories';
import Contact from './pages/user/Contact';
import ContactStatus from './pages/user/ContactStatus';
import EventSessions from './pages/admin/EventSessions/EventSessions';
import EventCustomFields from './pages/admin/EventCustomFields';
import AttendeeAttendanceScanner from './pages/user/AttendeeAttendanceScanner';
import SpeakerManagement from './pages/admin/ManageSpeaker';
import PaymentCheckout from './pages/user/PaymentCheckout';
import MyRegistration from './pages/user/MyRegistration';
import HelpCenter from './pages/user/HelpCenter';
import FAQs from './pages/user/FAQs';
import EventSupport from './pages/user/EventSupport';
import PrivacyPolicy from './pages/user/PrivacyPolicy';
import TermsOfService from './pages/user/TermsOfService';
import CookiePolicy from './pages/user/CookiePolicy';
import About from './pages/user/About';
import Favourite from './pages/user/Favourite';
import CreateEvent from './pages/admin/CreateEvent';
import WaitlistManagement from './pages/admin/WaitlistManagement';
import EventAnnouncements from './pages/admin/EventAnnouncements';
import ContactMessages from './pages/admin/ContactMessages';
import Feedback from './pages/user/Feedback';
import AdminFeedback from './pages/admin/AdminFeedback';
import OrganizerSupport from './pages/admin/OrgnizerSupport';
import ActivityLogs from './pages/admin/ActivityLogs';

function App() {
  return (
    <Routes>
      {/* User Roles */}
      <Route path="/" element={<HomePage />} />
      <Route path="/events" element={<EventsPage />} />
      <Route
        path="/events/:eventId/register"
        element={<EventRegistration />}
      />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/contact/status" element={<ContactStatus />} />
      <Route path="*" element={<HomePage />} />
      <Route path="/interests" element={<InterestsPage />} />
      <Route path="/recommended" element={<RecommendedPage />} />
      <Route path="/about" element={<About />} />
      <Route
        path="/events/:eventId/register"
        element={<EventRegistration />}
      />
      <Route
        path="/my-registration"
        element={<MyRegistration />}
      />
      <Route
        path="/my-registration/attendance/scanner"
        element={<AttendeeAttendanceScanner />}
      />

      <Route path="/payment" element={<PaymentCheckout />} />

      {/* Support Pages */}
        <Route
        path="/help-center"
        element={<HelpCenter />}
        />

        <Route
        path="/faqs"
        element={<FAQs />}
        />

        <Route
        path="/event-support"
        element={<EventSupport />}
        />

        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-of-service" element={<TermsOfService />} />
        <Route path="/cookie-policy" element={<CookiePolicy />} />
        <Route path="/favourite" element={<Favourite/>}/>
        <Route path="/feedback" element={<Feedback/>}/>

      {/* Admin Roles */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="events" element={<ManageEvents />} />
        <Route path="participants" element={<Participants/>}/>
        <Route path="waitlist" element={<WaitlistManagement />} />
        <Route path="contact-messages" element={<ContactMessages />} />
        <Route path="announcements" element={<EventAnnouncements />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="reports" element={<Reports />} />
        <Route path="activity-logs" element={<ActivityLogs />} />
        <Route path="profile" element={<AdminProfile />} />
        <Route path="categories" element={<ManageCategories />} />
        <Route path="events/create" element={<CreateEvent />} />
        <Route path="feedback" element={<AdminFeedback/>}/>
        <Route path="support" element={<OrganizerSupport/>}/>
        
        <Route
          path="event-sessions"
          element={<EventSessions />}
        />

        <Route
            path="event-speakers"
            element={<SpeakerManagement />}
        />
        <Route
          path="event-custom-fields"
          element={<EventCustomFields />}
        />
      </Route>
    </Routes>
  );
}

export default App;