import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import './JobDetailPage.css';

const JobDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [resume, setResume] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [alreadyApplied, setAlreadyApplied] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const { data } = await api.get(`/jobs/${id}`);
        setJob(data.job);

        // Check if candidate has already applied
        if (user?.role === 'candidate') {
          const { data: appsData } = await api.get('/applications/my');
          const applied = appsData.applications.some((app) => app.job?.id === id || app.job === id);
          setAlreadyApplied(applied);
        }
      } catch (err) {
        toast.error('Job not found');
        navigate('/jobs');
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id, user, navigate]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!resume) return toast.error('Please upload your resume');

    setApplying(true);
    try {
      const formData = new FormData();
      formData.append('resume', resume);
      formData.append('coverLetter', coverLetter);

      await api.post(`/applications/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success('Application submitted! Check your email for confirmation.');
      setShowModal(false);
      setAlreadyApplied(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Application failed');
    } finally {
      setApplying(false);
    }
  };

  const formatSalary = () => {
    if (!job?.salaryMin && !job?.salaryMax) return 'Not disclosed';
    const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: job.salaryCurrency || 'USD', maximumFractionDigits: 0 }).format(n);
    if (job.salaryMin && job.salaryMax) return `${fmt(job.salaryMin)} – ${fmt(job.salaryMax)}`;
    if (job.salaryMin) return `From ${fmt(job.salaryMin)}`;
    return `Up to ${fmt(job.salaryMax)}`;
  };

  if (loading) return <div className="loading-container"><div className="spinner" /></div>;
  if (!job) return null;

  return (
    <div className="job-detail">
      <div className="container job-detail__layout">
        {/* Main Content */}
        <div className="job-detail__main">
          {/* Header */}
          <div className="job-detail__header">
            <div className="job-detail__company-row">
              <div className="job-detail__logo">
                {job.companyLogo ? (
                  <img src={`/uploads/${job.companyLogo}`} alt={job.company} />
                ) : (
                  <div className="job-detail__logo-placeholder">{job.company?.charAt(0)}</div>
                )}
              </div>
              <div>
                <h1 className="job-detail__title">{job.title}</h1>
                <p className="job-detail__company">{job.company}</p>
              </div>
            </div>

            <div className="job-detail__tags">
              <span className="badge badge-primary">{job.jobType}</span>
              <span className="badge badge-gray">{job.category}</span>
              <span className="badge badge-gray">{job.experienceLevel} Level</span>
              {job.isFeatured && <span className="badge badge-warning">⭐ Featured</span>}
            </div>

            <div className="job-detail__meta">
              <div className="job-detail__meta-item">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" />
                </svg>
                {job.location}
              </div>
              <div className="job-detail__meta-item">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
                </svg>
                {formatSalary()} / {job.salaryPeriod}
              </div>
              <div className="job-detail__meta-item">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                Posted {new Date(job.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
              {job.applicationDeadline && (
                <div className="job-detail__meta-item">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                  </svg>
                  Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="job-detail__section">
            <h2>Job Description</h2>
            <div className="job-detail__text">{job.description}</div>
          </div>

          {/* Requirements */}
          <div className="job-detail__section">
            <h2>Requirements</h2>
            <div className="job-detail__text">{job.requirements}</div>
          </div>

          {/* Responsibilities */}
          {job.responsibilities && (
            <div className="job-detail__section">
              <h2>Responsibilities</h2>
              <div className="job-detail__text">{job.responsibilities}</div>
            </div>
          )}

          {/* Skills */}
          {job.skills?.length > 0 && (
            <div className="job-detail__section">
              <h2>Required Skills</h2>
              <div className="job-detail__skills">
                {job.skills.map((skill) => (
                  <span key={skill} className="skill-tag">{skill}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="job-detail__sidebar">
          <div className="job-apply-card">
            <div className="job-apply-card__stats">
              <div>
                <span>{job.applicationCount}</span>
                <span>Applicants</span>
              </div>
              <div>
                <span>{job.views}</span>
                <span>Views</span>
              </div>
            </div>

            {user?.role === 'candidate' ? (
              alreadyApplied ? (
                <div className="job-apply-card__applied">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                  Already Applied
                </div>
              ) : (
                <button className="job-apply-card__btn" onClick={() => setShowModal(true)}>
                  Apply Now
                </button>
              )
            ) : user?.role === 'employer' ? (
              <p className="job-apply-card__note">You're logged in as an employer.</p>
            ) : (
              <div>
                <Link to="/login" className="job-apply-card__btn">Login to Apply</Link>
                <p className="job-apply-card__note">Don't have an account? <Link to="/register">Sign up</Link></p>
              </div>
            )}
          </div>

          {/* Company Info */}
          <div className="company-info-card">
            <h3>About the Company</h3>
            <div className="company-info-card__logo">
              {job.companyLogo ? (
                <img src={`/uploads/${job.companyLogo}`} alt={job.company} />
              ) : (
                <div className="job-detail__logo-placeholder large">{job.company?.charAt(0)}</div>
              )}
            </div>
            <h4>{job.company}</h4>
            {job.employer?.industry && <p className="company-info-card__industry">{job.employer.industry}</p>}
            {job.companyDescription && <p className="company-info-card__desc">{job.companyDescription}</p>}
            {job.employer?.companyWebsite && (
              <a href={job.employer.companyWebsite} target="_blank" rel="noopener noreferrer" className="company-info-card__link">
                Visit Website →
              </a>
            )}
          </div>
        </aside>
      </div>

      {/* Application Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <div className="modal__header">
              <h2 id="modal-title">Apply for {job.title}</h2>
              <button className="modal__close" onClick={() => setShowModal(false)} aria-label="Close">×</button>
            </div>
            <form onSubmit={handleApply} className="modal__form">
              <div className="form-group">
                <label htmlFor="resume">Resume <span className="required">*</span></label>
                <p className="form-help">PDF, DOC, or DOCX (max 5MB)</p>
                <input
                  id="resume"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setResume(e.target.files[0])}
                  required
                />
                {resume && <span className="file-selected">✓ {resume.name}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="coverLetter">Cover Letter (optional)</label>
                <textarea
                  id="coverLetter"
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Write a brief cover letter..."
                  rows={5}
                  maxLength={2000}
                />
                <span className="char-count">{coverLetter.length}/2000</span>
              </div>
              <div className="modal__actions">
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-ghost btn-md">Cancel</button>
                <button type="submit" disabled={applying} className="btn btn-primary btn-md">
                  {applying ? <><span className="btn-spinner" /> Submitting...</> : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetailPage;
