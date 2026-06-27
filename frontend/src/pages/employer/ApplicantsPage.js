import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import './ApplicantsPage.css';

const STATUS_OPTIONS = ['pending', 'reviewed', 'shortlisted', 'rejected', 'hired'];

const ApplicantsPage = () => {
  const { jobId } = useParams();
  const [applications, setApplications] = useState([]);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);
  const [statusUpdate, setStatusUpdate] = useState({ status: '', notes: '' });
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [appsRes, jobRes] = await Promise.all([
          api.get(`/applications/job/${jobId}`),
          api.get(`/jobs/${jobId}`),
        ]);
        setApplications(appsRes.data.applications);
        setJob(jobRes.data.job);
      } catch (err) {
        toast.error('Failed to load applicants');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [jobId]);

  const handleStatusUpdate = async (appId) => {
    setUpdating(true);
    try {
      const { data } = await api.put(`/applications/${appId}/status`, statusUpdate);
      setApplications(applications.map((a) => (a.id === appId ? data.application : a)));
      setSelectedApp(null);
      toast.success('Status updated and candidate notified via email!');
    } catch (err) {
      toast.error('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const statusColors = {
    pending: 'badge-gray',
    reviewed: 'badge-primary',
    shortlisted: 'badge-warning',
    rejected: 'badge-danger',
    hired: 'badge-success',
  };

  if (loading) return <div className="loading-container"><div className="spinner" /></div>;

  return (
    <div className="applicants-page">
      <div className="container">
        <div className="applicants-header">
          <div>
            <Link to="/employer/dashboard" className="back-link">← Back to Dashboard</Link>
            <h1>{job?.title}</h1>
            <p>{job?.company} · {job?.location} · {applications.length} applicant{applications.length !== 1 ? 's' : ''}</p>
          </div>
        </div>

        {applications.length === 0 ? (
          <div className="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 00-3-3.87" /><path d="M16 3.13a4 4 0 010 7.75" />
            </svg>
            <h3>No applicants yet</h3>
            <p>Applications will appear here when candidates apply.</p>
          </div>
        ) : (
          <div className="applicants-grid">
            {applications.map((app) => (
              <div key={app.id} className="applicant-card">
                <div className="applicant-card__header">
                  <div className="applicant-card__avatar">{app.candidate?.name?.charAt(0) || '?'}</div>
                  <div>
                    <h3>{app.candidate?.name}</h3>
                    <a href={`mailto:${app.candidate?.email}`} className="applicant-card__email">
                      {app.candidate?.email}
                    </a>
                  </div>
                  <span className={`badge ${statusColors[app.status]} applicant-card__status`}>
                    {app.status}
                  </span>
                </div>

                {app.candidate?.phone && (
                  <p className="applicant-card__detail">📞 {app.candidate.phone}</p>
                )}
                {app.candidate?.location && (
                  <p className="applicant-card__detail">📍 {app.candidate.location}</p>
                )}
                {app.candidate?.experience && (
                  <p className="applicant-card__detail">💼 {app.candidate.experience}</p>
                )}
                {app.candidate?.education && (
                  <p className="applicant-card__detail">🎓 {app.candidate.education}</p>
                )}
                {app.candidate?.skills?.length > 0 && (
                  <div className="applicant-card__skills">
                    {app.candidate.skills.slice(0, 4).map((s) => (
                      <span key={s} className="skill-tag-sm">{s}</span>
                    ))}
                    {app.candidate.skills.length > 4 && <span className="skill-tag-sm">+{app.candidate.skills.length - 4}</span>}
                  </div>
                )}
                {app.coverLetter && (
                  <div className="applicant-card__cover">
                    <strong>Cover Letter:</strong>
                    <p>{app.coverLetter.substring(0, 150)}{app.coverLetter.length > 150 ? '...' : ''}</p>
                  </div>
                )}
                {app.notes && (
                  <div className="applicant-card__notes">
                    <strong>Notes:</strong> {app.notes}
                  </div>
                )}

                <div className="applicant-card__footer">
                  <span className="applicant-card__date">
                    Applied {new Date(app.appliedAt).toLocaleDateString()}
                  </span>
                  <div className="applicant-card__actions">
                    <a
                      href={`/${app.resume}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="applicant-action-btn applicant-action-btn--resume"
                    >
                      View Resume
                    </a>
                    <button
                      onClick={() => { setSelectedApp(app); setStatusUpdate({ status: app.status, notes: app.notes || '' }); }}
                      className="applicant-action-btn applicant-action-btn--update"
                    >
                      Update Status
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Status Update Modal */}
      {selectedApp && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setSelectedApp(null)}>
          <div className="modal" role="dialog" aria-modal="true">
            <div className="modal__header">
              <h2>Update Application Status</h2>
              <button className="modal__close" onClick={() => setSelectedApp(null)} aria-label="Close">×</button>
            </div>
            <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Updating status for <strong>{selectedApp.candidate?.name}</strong>
              </p>
              <div className="form-group">
                <label style={{ fontWeight: 600, fontSize: '0.875rem' }}>Status</label>
                <select
                  value={statusUpdate.status}
                  onChange={(e) => setStatusUpdate({ ...statusUpdate, status: e.target.value })}
                  style={{ padding: '0.75rem', border: '1.5px solid var(--border)', borderRadius: 'var(--radius)', fontFamily: 'inherit', fontSize: '0.9rem', marginTop: '0.4rem' }}
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label style={{ fontWeight: 600, fontSize: '0.875rem' }}>Notes for candidate (optional)</label>
                <textarea
                  value={statusUpdate.notes}
                  onChange={(e) => setStatusUpdate({ ...statusUpdate, notes: e.target.value })}
                  rows={3}
                  placeholder="Add a note that will be emailed to the candidate..."
                  style={{ padding: '0.75rem', border: '1.5px solid var(--border)', borderRadius: 'var(--radius)', fontFamily: 'inherit', fontSize: '0.875rem', marginTop: '0.4rem', resize: 'vertical' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button onClick={() => setSelectedApp(null)} className="btn btn-ghost btn-md">Cancel</button>
                <button onClick={() => handleStatusUpdate(selectedApp.id)} disabled={updating} className="btn btn-primary btn-md">
                  {updating ? <><span className="btn-spinner" /> Updating...</> : 'Update & Notify'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApplicantsPage;
