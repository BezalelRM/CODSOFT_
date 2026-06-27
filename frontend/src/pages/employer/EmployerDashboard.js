import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import './EmployerDashboard.css';

const EmployerDashboard = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const { data } = await api.get('/jobs/employer/myjobs');
      setJobs(data.jobs);
    } catch (err) {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job? All applications will be lost.')) return;
    setDeletingId(jobId);
    try {
      await api.delete(`/jobs/${jobId}`);
      setJobs(jobs.filter((j) => j.id !== jobId));
      toast.success('Job deleted');
    } catch (err) {
      toast.error('Failed to delete job');
    } finally {
      setDeletingId(null);
    }
  };

  const toggleJobStatus = async (job) => {
    try {
      const { data } = await api.put(`/jobs/${job.id}`, { isActive: !job.isActive });
      setJobs(jobs.map((j) => (j.id === job.id ? data.job : j)));
      toast.success(`Job ${data.job.isActive ? 'activated' : 'deactivated'}`);
    } catch (err) {
      toast.error('Failed to update job status');
    }
  };

  const totalApplications = jobs.reduce((sum, j) => sum + (j.applicationCount || 0), 0);
  const activeJobs = jobs.filter((j) => j.isActive).length;

  return (
    <div className="employer-dashboard">
      <div className="container">
        {/* Dashboard Header */}
        <div className="dashboard-header">
          <div>
            <h1>Employer Dashboard</h1>
            <p>Welcome back, {user?.companyName || user?.name}!</p>
          </div>
          <Link to="/employer/post-job" className="dashboard-header__btn">
            + Post New Job
          </Link>
        </div>

        {/* Stats */}
        <div className="dashboard-stats">
          <div className="dashboard-stat">
            <span className="dashboard-stat__icon">💼</span>
            <div>
              <span className="dashboard-stat__value">{jobs.length}</span>
              <span className="dashboard-stat__label">Total Jobs</span>
            </div>
          </div>
          <div className="dashboard-stat">
            <span className="dashboard-stat__icon">✅</span>
            <div>
              <span className="dashboard-stat__value">{activeJobs}</span>
              <span className="dashboard-stat__label">Active Jobs</span>
            </div>
          </div>
          <div className="dashboard-stat">
            <span className="dashboard-stat__icon">📋</span>
            <div>
              <span className="dashboard-stat__value">{totalApplications}</span>
              <span className="dashboard-stat__label">Total Applications</span>
            </div>
          </div>
          <div className="dashboard-stat">
            <span className="dashboard-stat__icon">👁️</span>
            <div>
              <span className="dashboard-stat__value">{jobs.reduce((s, j) => s + (j.views || 0), 0)}</span>
              <span className="dashboard-stat__label">Total Views</span>
            </div>
          </div>
        </div>

        {/* Jobs Table */}
        <div className="dashboard-section">
          <h2>My Job Listings</h2>
          {loading ? (
            <div className="loading-container"><div className="spinner" /></div>
          ) : jobs.length === 0 ? (
            <div className="empty-state">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16" />
              </svg>
              <h3>No jobs posted yet</h3>
              <p>Start attracting candidates by posting your first job.</p>
              <Link to="/employer/post-job" style={{ marginTop: '1rem', display: 'inline-block' }} className="dashboard-header__btn">
                Post a Job
              </Link>
            </div>
          ) : (
            <div className="jobs-table-wrap">
              <table className="jobs-table">
                <thead>
                  <tr>
                    <th>Job Title</th>
                    <th>Location</th>
                    <th>Type</th>
                    <th>Applications</th>
                    <th>Status</th>
                    <th>Posted</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((job) => (
                    <tr key={job.id}>
                      <td>
                        <div className="jobs-table__title">
                          <Link to={`/jobs/${job.id}`}>{job.title}</Link>
                          {job.isFeatured && <span className="badge badge-warning" style={{fontSize:'0.7rem'}}>Featured</span>}
                        </div>
                      </td>
                      <td>{job.location}</td>
                      <td><span className="badge badge-gray">{job.jobType}</span></td>
                      <td>
                        <Link to={`/employer/applicants/${job.id}`} className="applicants-link">
                          {job.applicationCount} applicants
                        </Link>
                      </td>
                      <td>
                        <button
                          className={`status-toggle ${job.isActive ? 'active' : 'inactive'}`}
                          onClick={() => toggleJobStatus(job)}
                          title={job.isActive ? 'Click to deactivate' : 'Click to activate'}
                        >
                          {job.isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td>{new Date(job.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div className="jobs-table__actions">
                          <Link to={`/employer/edit-job/${job.id}`} className="table-action-btn table-action-btn--edit">
                            Edit
                          </Link>
                          <button
                            onClick={() => handleDelete(job.id)}
                            disabled={deletingId === job.id}
                            className="table-action-btn table-action-btn--delete"
                          >
                            {deletingId === job.id ? '...' : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployerDashboard;
