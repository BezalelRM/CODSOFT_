import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <Link to="/" className="footer__logo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <rect x="2" y="7" width="20" height="14" rx="2" />
              <path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16" />
            </svg>
            <span>JobBoard</span>
          </Link>
          <p>Find your dream job or hire top talent. Connecting opportunities with talent.</p>
        </div>

        <div className="footer__links">
          <div className="footer__col">
            <h4>For Job Seekers</h4>
            <Link to="/jobs">Browse Jobs</Link>
            <Link to="/register">Create Account</Link>
            <Link to="/candidate/dashboard">My Applications</Link>
          </div>
          <div className="footer__col">
            <h4>For Employers</h4>
            <Link to="/employer/post-job">Post a Job</Link>
            <Link to="/register">Register Company</Link>
            <Link to="/employer/dashboard">Dashboard</Link>
          </div>
          <div className="footer__col">
            <h4>Company</h4>
            <Link to="/">About Us</Link>
            <Link to="/">Contact</Link>
            <Link to="/">Privacy Policy</Link>
          </div>
        </div>
      </div>
      <div className="footer__bottom">
        <div className="container">
          <p>© {new Date().getFullYear()} JobBoard. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
