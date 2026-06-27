import React, { useState } from 'react';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import './ProfilePage.css';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [saving, setSaving] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);

  const [profile, setProfile] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    location: user?.location || '',
    bio: user?.bio || '',
    skills: (user?.skills || []).join(', '),
    experience: user?.experience || '',
    education: user?.education || '',
    linkedIn: user?.linkedIn || '',
    website: user?.website || '',
  });

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const handleProfileChange = (e) => setProfile({ ...profile, [e.target.name]: e.target.value });
  const handlePasswordChange = (e) => setPasswords({ ...passwords, [e.target.name]: e.target.value });

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      Object.entries(profile).forEach(([key, val]) => {
        if (key === 'skills') {
          const skills = val.split(',').map((s) => s.trim()).filter(Boolean);
          skills.forEach((s) => formData.append('skills[]', s));
        } else {
          formData.append(key, val);
        }
      });
      if (resumeFile) formData.append('resume', resumeFile);

      const { data } = await api.put('/users/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      updateUser(data.user);
      toast.success('Profile updated!');
      setResumeFile(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      return toast.error('New passwords do not match');
    }
    setSaving(true);
    try {
      await api.put('/users/change-password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      toast.success('Password changed successfully!');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-page__header">
          <h1>My Profile</h1>
          <p>Keep your profile up to date to improve your chances of getting hired</p>
        </div>

        {/* Tabs */}
        <div className="profile-tabs">
          <button
            className={`profile-tab ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            👤 Profile Info
          </button>
          <button
            className={`profile-tab ${activeTab === 'resume' ? 'active' : ''}`}
            onClick={() => setActiveTab('resume')}
          >
            📄 Resume
          </button>
          <button
            className={`profile-tab ${activeTab === 'security' ? 'active' : ''}`}
            onClick={() => setActiveTab('security')}
          >
            🔒 Security
          </button>
        </div>

        {activeTab === 'profile' && (
          <form onSubmit={handleProfileSubmit} className="profile-form">
            <div className="form-section">
              <h2>Personal Information</h2>
              <div className="form-grid">
                <div className="form-field">
                  <label>Full Name</label>
                  <input type="text" name="name" value={profile.name} onChange={handleProfileChange} placeholder="John Doe" />
                </div>
                <div className="form-field">
                  <label>Phone</label>
                  <input type="tel" name="phone" value={profile.phone} onChange={handleProfileChange} placeholder="+1 (555) 000-0000" />
                </div>
                <div className="form-field">
                  <label>Location</label>
                  <input type="text" name="location" value={profile.location} onChange={handleProfileChange} placeholder="New York, NY" />
                </div>
                <div className="form-field">
                  <label>LinkedIn</label>
                  <input type="url" name="linkedIn" value={profile.linkedIn} onChange={handleProfileChange} placeholder="https://linkedin.com/in/yourprofile" />
                </div>
                <div className="form-field">
                  <label>Personal Website</label>
                  <input type="url" name="website" value={profile.website} onChange={handleProfileChange} placeholder="https://yourwebsite.com" />
                </div>
                <div className="form-field form-field--full">
                  <label>Bio</label>
                  <textarea name="bio" value={profile.bio} onChange={handleProfileChange} rows={4} placeholder="A brief introduction about yourself..." maxLength={500} />
                  <span className="form-help">{profile.bio.length}/500</span>
                </div>
              </div>
            </div>

            <div className="form-section">
              <h2>Professional Info</h2>
              <div className="form-grid">
                <div className="form-field">
                  <label>Experience</label>
                  <input type="text" name="experience" value={profile.experience} onChange={handleProfileChange} placeholder="e.g. 5 years in software development" />
                </div>
                <div className="form-field">
                  <label>Education</label>
                  <input type="text" name="education" value={profile.education} onChange={handleProfileChange} placeholder="e.g. B.S. Computer Science, MIT" />
                </div>
                <div className="form-field form-field--full">
                  <label>Skills</label>
                  <input type="text" name="skills" value={profile.skills} onChange={handleProfileChange} placeholder="React, Node.js, MongoDB, Python (comma-separated)" />
                  <span className="form-help">Separate each skill with a comma</span>
                </div>
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" disabled={saving} className="btn btn-primary btn-lg">
                {saving ? <><span className="btn-spinner" /> Saving...</> : 'Save Profile'}
              </button>
            </div>
          </form>
        )}

        {activeTab === 'resume' && (
          <div className="form-section">
            <h2>Resume Management</h2>
            {user?.resume ? (
              <div className="current-resume">
                <div className="current-resume__icon">📄</div>
                <div>
                  <p><strong>Current Resume</strong></p>
                  <a href={`/${user.resume}`} target="_blank" rel="noopener noreferrer" className="resume-view-link">
                    View / Download Current Resume
                  </a>
                </div>
              </div>
            ) : (
              <div className="no-resume">
                <p>No resume uploaded yet. Upload your resume to start applying for jobs.</p>
              </div>
            )}

            <form onSubmit={handleProfileSubmit} style={{ marginTop: '1.5rem' }}>
              <div className="form-field">
                <label>Upload New Resume</label>
                <div className="resume-upload-area">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setResumeFile(e.target.files[0])}
                    id="resume-upload"
                  />
                  <label htmlFor="resume-upload" className="resume-upload-label">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    {resumeFile ? resumeFile.name : 'Click to select file or drag and drop'}
                    <span>PDF, DOC, DOCX up to 5MB</span>
                  </label>
                </div>
              </div>
              {resumeFile && (
                <div className="form-actions">
                  <button type="submit" disabled={saving} className="btn btn-primary btn-md">
                    {saving ? <><span className="btn-spinner" /> Uploading...</> : '⬆️ Upload Resume'}
                  </button>
                </div>
              )}
            </form>
          </div>
        )}

        {activeTab === 'security' && (
          <form onSubmit={handlePasswordSubmit} className="profile-form">
            <div className="form-section">
              <h2>Change Password</h2>
              <div className="form-grid form-grid--single">
                <div className="form-field">
                  <label>Current Password</label>
                  <input type="password" name="currentPassword" value={passwords.currentPassword} onChange={handlePasswordChange} required autoComplete="current-password" />
                </div>
                <div className="form-field">
                  <label>New Password</label>
                  <input type="password" name="newPassword" value={passwords.newPassword} onChange={handlePasswordChange} required minLength={6} autoComplete="new-password" />
                </div>
                <div className="form-field">
                  <label>Confirm New Password</label>
                  <input type="password" name="confirmPassword" value={passwords.confirmPassword} onChange={handlePasswordChange} required autoComplete="new-password" />
                </div>
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" disabled={saving} className="btn btn-primary btn-lg">
                {saving ? <><span className="btn-spinner" /> Updating...</> : 'Change Password'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
