import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import '../../styles/user/MainLayout.css';
import Toast from './Toast';
import NotificationCenter from '../NotificationCenter';

const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [toast, setToast] = useState(null);

  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const isLoggedIn =
    localStorage.getItem('access_token') ||
    sessionStorage.getItem('access_token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('access_token');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('access_token');

     window.dispatchEvent(new Event('authChange'));

    setShowProfileMenu(false);

    setToast({
        type: 'success',
        message: 'You have been successfully logged out.'
    });

    setTimeout(() => {
        navigate('/');
    }, 1200);
  };

  return (
    
    <>
        {toast && (
        <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
        />
        )}
        <header className="main-header">
        <div className="header-container">

            {/* Logo */}
            <Link
            to="/"
            className="logo-brand"
            style={{ textDecoration: 'none' }}
            >
            <span className="logo-leaf">🌿</span>
            <span className="logo-title">Eventora</span>
            </Link>

            {/* Navigation Menu */}
            <nav className="nav-menu">

            <Link
                to="/"
                className={`nav-link ${
                location.pathname === '/' ? 'active' : ''
                }`}
            >
                Home
            </Link>

            <Link
                to="/events"
                className={`nav-link ${
                location.pathname === '/events' ? 'active' : ''
                }`}
            >
                Events
            </Link>

            <Link
                to="/about"
                className={`nav-link ${
                location.pathname === '/about' ? 'active' : ''
                }`}
            >
                About
            </Link>

            <Link
                to="/contact"
                className={`nav-link ${
                location.pathname === '/contact' ? 'active' : ''
                }`}
            >
                Contact
            </Link>

            </nav>

            {/* Right Actions */}
            <div className="header-actions">



            {!isLoggedIn ? (
                <>
                {/* Login */}
                <Link
                    to="/login"
                    className="btn-outline"
                    style={{ textDecoration: 'none' }}
                >
                    Login
                </Link>

                {/* Sign Up */}
                <Link
                    to="/register"
                    className="btn-solid"
                    style={{ textDecoration: 'none' }}
                >
                    Sign Up
                </Link>
                </>
            ) : (
                /* Profile */
                <>
                <NotificationCenter role="attendee" enabled={Boolean(isLoggedIn)} />
                <div className="profile-container">

                <button
                    className="profile-btn"
                    onClick={() =>
                    setShowProfileMenu(!showProfileMenu)
                    }
                >
                    <span className="profile-icon">👤</span>
                    <span>Profile</span>
                    <span className="profile-arrow">
                    {showProfileMenu ? '▲' : '▼'}
                    </span>
                </button>

                {showProfileMenu && (
                    <div className="profile-dropdown">

                    <Link
                        to="/profile"
                        onClick={() => setShowProfileMenu(false)}
                    >
                        ♟ My Profile
                    </Link>

                    <Link
                        to="/favourite"
                        onClick={() => setShowProfileMenu(false)}
                        >
                        ❤️ Favourite Events
                    </Link>

                    <Link
                        to="/my-registration"
                        onClick={() => setShowProfileMenu(false)}
                    >
                        🎟️ My Registrations
                    </Link>

                    <Link
                        to="/feedback"
                        onClick={() => setShowProfileMenu(false)}
                    >
                        ⭐ Feedback
                    </Link>

                    <button onClick={handleLogout}>
                        🚪 Logout
                    </button>

                    </div>
                )}

                </div>
                </>
            )}

            </div>
        </div>
        </header>
    </>
  );
};

export default Header;