import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import './CandidateDashboard.css';

const STATUS_COLORS = {
  pending: 'badge-gray',
  reviewed: 'badge-primary',
  shortlisted: 'badge-warning',
  rejected: 'badge-danger',
  hired: 'badge-success',
};

const CandidateDashboard = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const { data } = await api.get('/applications/my');
        setApplications(data.applications);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, []);

  const stats = {
    total: applications.length,
    pending: applications.filter((a) => a.status === 'pending').length,
    shortlisted: applications.filter((a) => a.status === 'shortlisted').length,
    hired: applications.filter((a) => a.status === 'hired').length,
  };

  return (
    <div className="candidate-dashboard">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>Candidate Dashboard</h1>
            <p>Welcome back, {user?.name}!</p>
          </div>
          <div className="dashboard-header__actions">
            <Link to="/candidate/profile" className="dashboard-header__btn dashboard-header__btn--outline">
              ✏️ Edit Profile
            </Link>
            <Link to="/jobs" className="dashboard-header__btn">
              🔍 Browse Jobs
            </Link>
          </div>
        </div>

        {/* Profile Completion Banner */}
        {!user?.resume && (
          <div className="profile-banner">
            <div>
              <strong>Complete your profile</strong>
              <p>Upload your resume to apply for jobs faster.</p>
            </div>
            <Link to="/candidate/profile" className="profile-banner__btn">Upload Resume</Link>
          </div>
        )}

        {/* Stats */}
        <div className="dashboard-stats">
          {[
            { label: 'Total Applied', value: stats.total, icon: '📋', color: '#2563eb' },
            { label: 'Pending Review', value: stats.pending, icon: '⏳', color: '#6b7280' },
            { label: 'Shortlisted', value: stats.shortlisted, icon: '⭐', color: '#d97706' },
            { label: 'Hired', value: stats.hired, icon: '🎉', color: '#059669' },
          ].map((s) => (
            <div key={s.label} className="dashboard-stat">
              <span className="dashboard-stat__icon">{s.icon}</span>
              <div>
                <span className="dashboard-stat__value" style={{ color: s.color }}>{s.value}</span>
                <span className="dashboard-stat__label">{s.label}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Profile Info */}
        <div className="candidate-profile-card">
          <div className="candidate-profile-card__left">
            <div className="candidate-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
            <div>
              <h3>{user?.name}</h3>
              <p>{user?.email}</p>
              {user?.location && <p>📍 {user.location}</p>}
              {user?.experience && <p>💼 {user.experience}</p>}
            </div>
          </div>
          <div className="candidate-profile-card__right">
            {user?.skills?.length > 0 && (
              <div className="candidate-skills">
                {user.skills.slice(0, 6).map((s) => (
                  <span key={s} className="skill-tag">{s}</span>
                ))}
              </div>
            )}
            {user?.resume ? (
              <a href={`/${user.resume}`} target="_blank" rel="noopener noreferrer" className="resume-link">
                📄 View My Resume
              </a>
            ) : (
              <Link to="/candidate/profile" className="resume-link resume-link--missing">
                ⚠️ No resume uploaded
              </Link>
            )}
          </div>
        </div>

        {/* Applications */}
        <div className="dashboard-section">
          <h2>My Applications</h2>
          {loading ? (
            <div className="loading-container"><div className="spinner" /></div>
          ) : applications.length === 0 ? (
            <div className="empty-state">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" />
              </svg>
              <h3>No applications yet</h3>
              <p>Start applying for jobs to see them here.</p>
              <Link to="/jobs" style={{ marginTop: '1rem', display: 'inline-block', color: 'var(--primary)', fontWeight: 600 }}>
                Browse Jobs →
              </Link>
            </div>
          ) : (
            <div className="applications-list">
              {applications.map((app) => (
                <div key={app.id} className="application-item">
                  <div className="application-item__info">
                    <Link to={`/jobs/${app.job?.id}`} className="application-item__title">
                      {app.job?.title || 'Job not available'}
                    </Link>
                    <div className="application-item__meta">
                      <span>{app.job?.company}</span>
                      {app.job?.location && <span>· {app.job.location}</span>}
                      {app.job?.jobType && <span className="badge badge-gray">{app.job.jobType}</span>}
                      {!app.job?.isActive && <span className="badge badge-danger">Closed</span>}
                    </div>
                  </div>
                  <div className="application-item__right">
                    <span className={`badge ${STATUS_COLORS[app.status]}`}>
                      {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                    </span>
                    <span className="application-item__date">
                      {new Date(app.appliedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CandidateDashboard;
