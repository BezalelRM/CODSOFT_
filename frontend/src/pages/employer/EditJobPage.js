import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import './JobForm.css';

const EditJobPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const { data } = await api.get(`/jobs/${id}`);
        const job = data.job;
        setForm({
          title: job.title || '',
          description: job.description || '',
          requirements: job.requirements || '',
          responsibilities: job.responsibilities || '',
          company: job.company || '',
          location: job.location || '',
          jobType: job.jobType || 'Full-time',
          category: job.category || 'Technology',
          salaryMin: job.salaryMin || '',
          salaryMax: job.salaryMax || '',
          salaryCurrency: job.salaryCurrency || 'USD',
          salaryPeriod: job.salaryPeriod || 'yearly',
          skills: (job.skills || []).join(', '),
          experienceLevel: job.experienceLevel || 'Mid',
          applicationDeadline: job.applicationDeadline ? job.applicationDeadline.split('T')[0] : '',
          isActive: job.isActive !== undefined ? job.isActive : true,
          isFeatured: job.isFeatured || false,
          companyDescription: job.companyDescription || '',
        });
      } catch (err) {
        toast.error('Failed to load job');
        navigate('/employer/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        skills: form.skills ? form.skills.split(',').map((s) => s.trim()).filter(Boolean) : [],
        salaryMin: form.salaryMin ? Number(form.salaryMin) : undefined,
        salaryMax: form.salaryMax ? Number(form.salaryMax) : undefined,
        applicationDeadline: form.applicationDeadline || undefined,
      };
      await api.put(`/jobs/${id}`, payload);
      toast.success('Job updated successfully!');
      navigate('/employer/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update job');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) return <div className="loading-container"><div className="spinner" /></div>;

  return (
    <div className="job-form-page">
      <div className="container">
        <div className="job-form-header">
          <h1>Edit Job</h1>
          <p>Update the details for this job listing</p>
        </div>

        <form onSubmit={handleSubmit} className="job-form">
          <div className="form-section">
            <h2>Basic Information</h2>
            <div className="form-grid">
              <div className="form-field form-field--full">
                <label>Job Title <span className="required">*</span></label>
                <input type="text" name="title" value={form.title} onChange={handleChange} required />
              </div>
              <div className="form-field">
                <label>Company Name <span className="required">*</span></label>
                <input type="text" name="company" value={form.company} onChange={handleChange} required />
              </div>
              <div className="form-field">
                <label>Location <span className="required">*</span></label>
                <input type="text" name="location" value={form.location} onChange={handleChange} required />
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
                <input type="date" name="applicationDeadline" value={form.applicationDeadline} onChange={handleChange} />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h2>Compensation</h2>
            <div className="form-grid">
              <div className="form-field">
                <label>Min Salary</label>
                <input type="number" name="salaryMin" value={form.salaryMin} onChange={handleChange} min={0} />
              </div>
              <div className="form-field">
                <label>Max Salary</label>
                <input type="number" name="salaryMax" value={form.salaryMax} onChange={handleChange} min={0} />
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
              <textarea name="description" value={form.description} onChange={handleChange} rows={6} required />
            </div>
            <div className="form-field" style={{ marginTop: '1rem' }}>
              <label>Requirements <span className="required">*</span></label>
              <textarea name="requirements" value={form.requirements} onChange={handleChange} rows={5} required />
            </div>
            <div className="form-field" style={{ marginTop: '1rem' }}>
              <label>Responsibilities</label>
              <textarea name="responsibilities" value={form.responsibilities} onChange={handleChange} rows={5} />
            </div>
            <div className="form-field" style={{ marginTop: '1rem' }}>
              <label>Required Skills</label>
              <input type="text" name="skills" value={form.skills} onChange={handleChange} placeholder="Comma-separated" />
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
                <span>Featured job</span>
              </label>
            </div>
          </div>

          <div className="form-actions">
            <button type="button" onClick={() => navigate('/employer/dashboard')} className="btn btn-ghost btn-lg">Cancel</button>
            <button type="submit" disabled={saving} className="btn btn-primary btn-lg">
              {saving ? <><span className="btn-spinner" /> Saving...</> : '💾 Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditJobPage;
