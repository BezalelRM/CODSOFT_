import React from 'react';
import { Link } from 'react-router-dom';
import './JobCard.css';

const JobCard = ({ job }) => {
  const formatSalary = () => {
    if (!job.salaryMin && !job.salaryMax) return 'Salary not disclosed';
    const currency = job.salaryCurrency || 'USD';
    const period = job.salaryPeriod || 'yearly';
    const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(n);
    if (job.salaryMin && job.salaryMax) return `${fmt(job.salaryMin)} – ${fmt(job.salaryMax)} / ${period}`;
    if (job.salaryMin) return `From ${fmt(job.salaryMin)} / ${period}`;
    return `Up to ${fmt(job.salaryMax)} / ${period}`;
  };

  const timeAgo = (date) => {
    const diff = Date.now() - new Date(date);
    const days = Math.floor(diff / 86400000);
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 30) return `${days}d ago`;
    return new Date(date).toLocaleDateString();
  };

  return (
    <Link to={`/jobs/${job.id}`} className="job-card">
      {job.isFeatured && <span className="job-card__featured">Featured</span>}
      <div className="job-card__header">
        <div className="job-card__logo">
          {job.companyLogo ? (
            <img src={`/uploads/${job.companyLogo}`} alt={job.company} />
          ) : (
            <div className="job-card__logo-placeholder">
              {job.company?.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
        <div className="job-card__company-info">
          <span className="job-card__company">{job.company}</span>
          <span className="job-card__posted">{timeAgo(job.createdAt)}</span>
        </div>
      </div>

      <h3 className="job-card__title">{job.title}</h3>

      <div className="job-card__meta">
        <span className="job-card__meta-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          {job.location}
        </span>
        <span className="job-card__meta-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
            <path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16" />
          </svg>
          {job.jobType}
        </span>
      </div>

      <div className="job-card__salary">{formatSalary()}</div>

      <div className="job-card__footer">
        <span className="badge badge-primary">{job.category}</span>
        <span className="badge badge-gray">{job.experienceLevel}</span>
        {job.applicationCount > 0 && (
          <span className="job-card__apps">{job.applicationCount} applied</span>
        )}
      </div>
    </Link>
  );
};

export default JobCard;
