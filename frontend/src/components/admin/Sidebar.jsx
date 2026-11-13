import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Layers,
  Calendar,
  Clock,
  SlidersHorizontal,
  Mic,
  Users,
  ClipboardCheck,
  ListOrdered,
  UserCircle,
  LogOut
} from 'lucide-react';

import '../../styles/admin/adminDashboard.css';


const Sidebar = () => {

  const navigate = useNavigate();

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Categories', path: '/admin/categories', icon: Layers },
    { name: 'Manage Events', path: '/admin/events', icon: Calendar },
    { name: 'Event Sessions', path: '/admin/event-sessions', icon: Clock },
    { name: 'Event Custom Field', path: '/admin/event-custom-fields', icon: SlidersHorizontal },
    { name: 'Event Speakers', path: '/admin/event-speakers', icon: Mic },

    { name: 'Participants', path: '/admin/participants', icon: Users },
    { name: 'Attendance', path: '/admin/attendance', icon: ClipboardCheck },
    { name: 'Waitlist', path: '/admin/waitlist', icon: ListOrdered },
    // { name: 'Notifications', path: '/admin/notifications', icon: Bell },
    // { name: 'Reports', path: '/admin/reports', icon: BarChart3 },
    { name: 'Profile', path: '/admin/profile', icon: UserCircle },

  ];

  const handleLogout = () => {

    // Remove login data
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');

    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('user');

    // Go to login page
    navigate('/login');
  };

  return (
    <aside className="admin-sidebar">

      <div>

        <div className="sidebar-logo">
          <div className="logo-icon">🌱</div>
          <h1 className="logo-text">Eventora</h1>
        </div>

        <nav className="sidebar-nav">

          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `sidebar-nav-item ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}

        </nav>

      </div>

      <button
        type="button"
        className="sidebar-logout-btn"
        onClick={handleLogout}
      >
        <LogOut size={18} />
        <span>Logout</span>
      </button>

    </aside>
  );
};

export default Sidebar;