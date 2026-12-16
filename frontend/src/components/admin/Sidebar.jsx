import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Calendar,
  ChevronDown,
  ClipboardCheck,
  Clock,
  History,
  Layers,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Megaphone,
  MessageSquareText,
  Mic,
  SlidersHorizontal,
  Users,
  UserCircle,
} from 'lucide-react';

import '../../styles/admin/adminDashboard.css';

const eventSetupItems = [
  { name: 'Categories', path: '/admin/categories', icon: Layers },
  { name: 'Event Sessions', path: '/admin/event-sessions', icon: Clock },
  {
    name: 'Custom Fields',
    path: '/admin/event-custom-fields',
    icon: SlidersHorizontal,
  },
  { name: 'Event Speakers', path: '/admin/event-speakers', icon: Mic },
];

const attendeeItems = [
  { name: 'Participants', path: '/admin/participants', icon: Users },
  { name: 'Attendance', path: '/admin/attendance', icon: ClipboardCheck },
  { name: 'Waitlist', path: '/admin/waitlist', icon: ListOrdered },
  { name: 'Feedback', path: '/admin/feedback', icon: MessageSquareText  },
  { name: 'Support Request', path: '/admin/support', icon: MessageSquareText  },
  {
    name: 'Contact Messages',
    path: '/admin/contact-messages',
    icon: MessageSquareText,
  },
];

const systemItems = [
  { name: 'Activity Logs', path: '/admin/activity-logs', icon: History },
];

const isPathInGroup = (pathname, items) =>
  items.some(
    (item) => pathname === item.path || pathname.startsWith(`${item.path}/`)
  );

const SidebarGroup = ({
  label,
  items,
  isOpen,
  onToggle,
  onNavigate,
  pathname,
}) => (
  <div className={`sidebar-group${isOpen ? ' is-open' : ''}`}>
    <button
      type="button"
      className="sidebar-group-toggle"
      aria-expanded={isOpen}
      onClick={onToggle}
    >
      <span>{label}</span>
      <ChevronDown size={15} className="sidebar-group-chevron" />
    </button>
    {isOpen && (
      <div className="sidebar-group-items">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-nav-item sidebar-sub-item ${
                  isActive || pathname.startsWith(`${item.path}/`)
                    ? 'active'
                    : ''
                }`
              }
              onClick={onNavigate}
            >
              <Icon size={17} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </div>
    )}
  </div>
);

const Sidebar = ({ isOpen = false, onClose = () => {} }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [groupOverrides, setGroupOverrides] = useState({});
  const openGroups = {
    setup:
      groupOverrides.setup ?? isPathInGroup(pathname, eventSetupItems),
    attendees:
      groupOverrides.attendees ?? isPathInGroup(pathname, attendeeItems),
    system:
      groupOverrides.system ?? isPathInGroup(pathname, systemItems),
  };

  const toggleGroup = (group) => {
    setGroupOverrides((current) => ({
      ...current,
      [group]: !openGroups[group],
    }));
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('user');
    window.dispatchEvent(new Event('authChange'));
    onClose();
    navigate('/login');
  };

  return (
    <>
      {isOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close organizer navigation"
          onClick={onClose}
        />
      )}
      <aside className={`admin-sidebar${isOpen ? ' is-mobile-open' : ''}`}>
      <div className="sidebar-main">
        <div className="sidebar-logo">
          <div className="logo-icon">🌱</div>
          <h1 className="logo-text">Eventora</h1>
          <span className="sidebar-console-label">STUDIO</span>
        </div>

        <nav className="sidebar-nav" aria-label="Organizer navigation">
          <span className="sidebar-nav-caption">WORKSPACE</span>
          <NavLink
            to="/admin/dashboard"
            className={({ isActive }) =>
              `sidebar-nav-item ${isActive ? 'active' : ''}`
            }
            onClick={onClose}
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </NavLink>
          <NavLink
            to="/admin/events"
            className={({ isActive }) =>
              `sidebar-nav-item ${isActive ? 'active' : ''}`
            }
            onClick={onClose}
          >
            <Calendar size={18} />
            <span>Manage Events</span>
          </NavLink>
          <NavLink
            to="/admin/announcements"
            className={({ isActive }) =>
              `sidebar-nav-item sidebar-pulse-link ${
                isActive ? 'active' : ''
              }`
            }
            onClick={onClose}
          >
            <Megaphone size={18} />
            <span>Event Pulse</span>
            <span className="sidebar-pulse-indicator" />
          </NavLink>

          <span className="sidebar-nav-caption sidebar-tools-caption">
            EVENT TOOLS
          </span>
          <SidebarGroup
            label="Event setup"
            items={eventSetupItems}
            isOpen={openGroups.setup}
            onToggle={() => toggleGroup('setup')}
            onNavigate={onClose}
            pathname={pathname}
          />
          <SidebarGroup
            label="Attendee operations"
            items={attendeeItems}
            isOpen={openGroups.attendees}
            onToggle={() => toggleGroup('attendees')}
            onNavigate={onClose}
            pathname={pathname}
          />
          <SidebarGroup
            label="System"
            items={systemItems}
            isOpen={openGroups.system}
            onToggle={() => toggleGroup('system')}
            onNavigate={onClose}
            pathname={pathname}
          />
        </nav>
      </div>

      <div className="sidebar-footer">
        <NavLink
          to="/admin/profile"
          className={({ isActive }) =>
            `sidebar-nav-item sidebar-profile-link ${
              isActive ? 'active' : ''
            }`
          }
          onClick={onClose}
        >
          <UserCircle size={18} />
          <span>Profile</span>
        </NavLink>
        <button
          type="button"
          className="sidebar-logout-btn"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
      </aside>
    </>
  );
};

export default Sidebar;
