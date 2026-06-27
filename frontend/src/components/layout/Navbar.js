import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand" onClick={() => setMenuOpen(false)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <rect x="2" y="7" width="20" height="14" rx="2" />
            <path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16" />
          </svg>
          <span>JobBoard</span>
        </Link>

        <button
          className={`navbar__hamburger ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          <span />
          <span />
          <span />
        </button>

        <div className={`navbar__menu ${menuOpen ? 'open' : ''}`}>
          <div className="navbar__links">
            <Link to="/" className={`navbar__link ${isActive('/') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>Home</Link>
            <Link to="/jobs" className={`navbar__link ${isActive('/jobs') ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>Jobs</Link>
          </div>

          <div className="navbar__actions">
            {user ? (
              <>
                <Link
                  to={user.role === 'employer' ? '/employer/dashboard' : '/candidate/dashboard'}
                  className="navbar__link"
                  onClick={() => setMenuOpen(false)}
                >
                  Dashboard
                </Link>
                {user.role === 'employer' && (
                  <Link to="/employer/post-job" className="navbar__btn navbar__btn--primary" onClick={() => setMenuOpen(false)}>
                    Post a Job
                  </Link>
                )}
                <div className="navbar__user">
                  <span className="navbar__avatar">{user.name?.charAt(0).toUpperCase()}</span>
                  <span className="navbar__username">{user.name?.split(' ')[0]}</span>
                </div>
                <button onClick={handleLogout} className="navbar__btn navbar__btn--outline">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="navbar__btn navbar__btn--outline" onClick={() => setMenuOpen(false)}>Login</Link>
                <Link to="/register" className="navbar__btn navbar__btn--primary" onClick={() => setMenuOpen(false)}>Sign Up</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
