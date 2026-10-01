import React, { useEffect, useState } from 'react';
import { Search, Bell, ChevronDown } from 'lucide-react';
import { getCurrentUser } from '../../services/api';
import '../../styles/admin/adminDashboard.css';

const Header = () => {

  const [user, setUser] = useState({
    fullName: '',
    avatarUrl: '',
  });

  useEffect(() => {

    const fetchUser = async () => {
      try {

        const data = await getCurrentUser();

        setUser({
          fullName: data.full_name || 'Organizer',

          avatarUrl: data.profile_image_url
            ? `http://127.0.0.1:8000${data.profile_image_url}`
            : '',
        });

      } catch (error) {
        console.error('Failed to load admin details:', error);
      }
    };

    fetchUser();

  }, []);

  return (
    <header className="admin-header">

      {/* Search */}
      <div className="header-search">

        <Search
          className="header-search-icon"
          size={18}
        />

        <input
          type="text"
          placeholder="Search events, participants..."
          className="header-search-input"
        />

      </div>


      <div className="header-right">

        {/* Notification */}
        <button className="header-notify-btn">
          <Bell size={20} />
          <span className="header-notify-badge"></span>
        </button>


        {/* Logged-in Organizer */}
        <div className="header-user-profile">

          {user.avatarUrl ? (

            <img
              src={user.avatarUrl}
              alt={user.fullName}
              className="header-avatar"
            />

          ) : (

            <div className="header-avatar-placeholder">
              {user.fullName
                ? user.fullName.charAt(0).toUpperCase()
                : 'O'}
            </div>

          )}

          <span className="header-username">
            {user.fullName || 'Organizer'}
          </span>

          <ChevronDown
            size={16}
            color="#9ca3af"
          />

        </div>

      </div>

    </header>
  );
};

export default Header;