import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import './JobForm.css';

const INITIAL_FORM = {
  title: '', description: '', requirements: '', responsibilities: '',
  company: '', location: '', jobType: 'Full-time', category: 'Technology',
  salaryMin: '', salaryMax: '', salaryCurrency: 'USD', salaryPeriod: 'yearly',
  skills: '', experienceLevel: 'Mid', applicationDeadline: '',
  isActive: true, isFeatured: false, companyDescription: '',
};

const PostJobPage = () => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        skills: form.skills ? form.skills.split(',').map((s) => s.trim()).filter(Boolean) : [],
        salaryMin: form.salaryMin ? Number(form.salaryMin) : undefined,
        salaryMax: form.salaryMax ? Number(form.salaryMax) : undefined,
        applicationDeadline: form.applicationDeadline || undefined,
      };

      await api.post('/jobs', payload);
      toast.success('Job posted successfully!');
      navigate('/employer/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="job-form-page">
      <div className="container">
        <div className="job-form-header">
          <h1>Post a New Job</h1>
          <p>Fill in the details to attract the best candidates</p>
        </div>

        <form onSubmit={handleSubmit} className="job-form">
          <div className="form-section">
            <h2>Basic Information</h2>
            <div className="form-grid">
              <div className="form-field form-field--full">
                <label>Job Title <span className="required">*</span></label>
                <input type="text" name="title" value={form.title} onChange={handleChange} placeholder="e.g. Senior React Developer" required />
              </div>
              <div className="form-field">
                <label>Company Name <span className="required">*</span></label>
                <input type="text" name="company" value={form.company} onChange={handleChange} placeholder="Your company name" required />
              </div>
              <div className="form-field">
                <label>Location <span className="required">*</span></label>
                <input type="text" name="location" value={form.location} onChange={handleChange} placeholder="e.g. New York, NY or Remote" required />
              </div>
              <div className="form-field">
                <label>Job Type</label>
                <select name="jobType" value={form.jobType} onChange={handleChange}>
                  {['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote', 'Freelance'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-field">
                <label>Category</label>
                <select name="category" value={form.category} onChange={handleChange}>
                  {['Technology', 'Marketing', 'Sales', 'Finance', 'Healthcare', 'Education', 'Design', 'Engineering', 'Human Resources', 'Other'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-field">
                <label>Experience Level</label>
                <select name="experienceLevel" value={form.experienceLevel} onChange={handleChange}>
                  {['Entry', 'Mid', 'Senior', 'Lead', 'Executive'].map(l => <option key={l}>{l}</option>)}
                </select>
              </div>
              <div className="form-field">
                <label>Application Deadline</label>
                <input type="date" name="applicationDeadline" value={form.applicationDeadline} onChange={handleChange} min={new Date().toISOString().split('T')[0]} />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h2>Compensation</h2>
            <div className="form-grid">
              <div className="form-field">
                <label>Min Salary</label>
                <input type="number" name="salaryMin" value={form.salaryMin} onChange={handleChange} placeholder="e.g. 60000" min={0} />
              </div>
              <div className="form-field">
                <label>Max Salary</label>
                <input type="number" name="salaryMax" value={form.salaryMax} onChange={handleChange} placeholder="e.g. 90000" min={0} />
              </div>
              <div className="form-field">
                <label>Currency</label>
                <select name="salaryCurrency" value={form.salaryCurrency} onChange={handleChange}>
                  {['USD', 'EUR', 'GBP', 'CAD', 'AUD'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-field">
                <label>Pay Period</label>
                <select name="salaryPeriod" value={form.salaryPeriod} onChange={handleChange}>
                  {['hourly', 'monthly', 'yearly'].map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="form-section">
            <h2>Job Details</h2>
            <div className="form-field">
              <label>Job Description <span className="required">*</span></label>
              <textarea name="description" value={form.description} onChange={handleChange} rows={6} placeholder="Describe the role, team, and what the candidate will be working on..." required />
            </div>
            <div className="form-field" style={{ marginTop: '1rem' }}>
              <label>Requirements <span className="required">*</span></label>
              <textarea name="requirements" value={form.requirements} onChange={handleChange} rows={5} placeholder="List the required qualifications, skills, and experience..." required />
            </div>
            <div className="form-field" style={{ marginTop: '1rem' }}>
              <label>Responsibilities</label>
              <textarea name="responsibilities" value={form.responsibilities} onChange={handleChange} rows={5} placeholder="Outline the key responsibilities and day-to-day tasks..." />
            </div>
            <div className="form-field" style={{ marginTop: '1rem' }}>
              <label>Required Skills</label>
              <input type="text" name="skills" value={form.skills} onChange={handleChange} placeholder="e.g. React, Node.js, MongoDB (comma-separated)" />
              <span className="form-help">Separate skills with commas</span>
            </div>
          </div>

          <div className="form-section">
            <h2>Company Info</h2>
            <div className="form-field">
              <label>Company Description</label>
              <textarea name="companyDescription" value={form.companyDescription} onChange={handleChange} rows={3} placeholder="Brief description of your company..." />
            </div>
          </div>

          <div className="form-section">
            <h2>Settings</h2>
            <div className="form-checkboxes">
              <label className="form-checkbox">
                <input type="checkbox" name="isActive" checked={form.isActive} onChange={handleChange} />
                <span>Active (visible to candidates)</span>
              </label>
              <label className="form-checkbox">
                <input type="checkbox" name="isFeatured" checked={form.isFeatured} onChange={handleChange} />
                <span>Featured job (shown on homepage)</span>
              </label>
            </div>
          </div>

          <div className="form-actions">
            <button type="button" onClick={() => navigate('/employer/dashboard')} className="btn btn-ghost btn-lg">Cancel</button>
            <button type="submit" disabled={loading} className="btn btn-primary btn-lg">
              {loading ? <><span className="btn-spinner" /> Posting...</> : '🚀 Post Job'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostJobPage;
