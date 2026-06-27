import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';
import JobCard from '../components/common/JobCard';
import './HomePage.css';

const CATEGORIES = ['Technology', 'Marketing', 'Finance', 'Healthcare', 'Design', 'Engineering', 'Education', 'Sales'];

const HomePage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [stats, setStats] = useState({ jobs: 0, companies: 0, candidates: 0 });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featuredRes, allRes] = await Promise.all([
          api.get('/jobs/featured'),
          api.get('/jobs?limit=1'),
        ]);
        setFeaturedJobs(featuredRes.data.jobs);
        setStats((s) => ({ ...s, jobs: allRes.data.total || 0 }));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm) params.set('search', searchTerm);
    if (searchLocation) params.set('location', searchLocation);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="container hero__content">
          <div className="hero__text">
            <h1 className="hero__title">
              Find Your <span className="hero__highlight">Dream Job</span> Today
            </h1>
            <p className="hero__subtitle">
              Discover thousands of job opportunities from top companies. Your next career move starts here.
            </p>
            <form className="hero__search" onSubmit={handleSearch}>
              <div className="hero__search-field">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
                </svg>
                <input
                  type="text"
                  placeholder="Job title, keywords..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="hero__search-field">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" />
                </svg>
                <input
                  type="text"
                  placeholder="City, state, or remote"
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                />
              </div>
              <button type="submit" className="hero__search-btn">Search Jobs</button>
            </form>
            <div className="hero__tags">
              <span>Popular:</span>
              {['React Developer', 'Product Manager', 'Data Scientist', 'UX Designer'].map((t) => (
                <button key={t} className="hero__tag" onClick={() => navigate(`/jobs?search=${encodeURIComponent(t)}`)}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="hero__illustration" aria-hidden="true">
            <div className="hero__card-float hero__card-float--1">
              <span>🚀</span> New opportunities daily
            </div>
            <div className="hero__card-float hero__card-float--2">
              <span>✅</span> Verified employers
            </div>
            <div className="hero__card-float hero__card-float--3">
              <span>💼</span> {stats.jobs}+ active jobs
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="stats">
        <div className="container stats__grid">
          {[
            { label: 'Active Jobs', value: `${stats.jobs}+`, icon: '💼' },
            { label: 'Companies', value: '500+', icon: '🏢' },
            { label: 'Candidates', value: '10k+', icon: '👥' },
            { label: 'Placements', value: '2k+', icon: '🎯' },
          ].map((s) => (
            <div key={s.label} className="stat-card">
              <span className="stat-card__icon">{s.icon}</span>
              <span className="stat-card__value">{s.value}</span>
              <span className="stat-card__label">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Browse by Category */}
      <section className="categories section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Browse by Category</h2>
            <p className="section-subtitle">Explore jobs across top industries</p>
          </div>
          <div className="categories__grid">
            {CATEGORIES.map((cat) => (
              <Link to={`/jobs?category=${cat}`} key={cat} className="category-card">
                <span className="category-card__icon">
                  {cat === 'Technology' && '💻'}
                  {cat === 'Marketing' && '📣'}
                  {cat === 'Finance' && '💰'}
                  {cat === 'Healthcare' && '🏥'}
                  {cat === 'Design' && '🎨'}
                  {cat === 'Engineering' && '⚙️'}
                  {cat === 'Education' && '📚'}
                  {cat === 'Sales' && '📈'}
                </span>
                <span>{cat}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="featured-jobs section section--gray">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Featured Jobs</h2>
            <p className="section-subtitle">Hand-picked opportunities from top employers</p>
          </div>
          {loading ? (
            <div className="loading-container"><div className="spinner" /></div>
          ) : featuredJobs.length > 0 ? (
            <>
              <div className="jobs-grid">
                {featuredJobs.map((job) => <JobCard key={job.id} job={job} />)}
              </div>
              <div className="text-center" style={{ marginTop: '2rem' }}>
                <Link to="/jobs" className="view-all-btn">View All Jobs →</Link>
              </div>
            </>
          ) : (
            <div className="empty-state">
              <p>No featured jobs at the moment. <Link to="/jobs">Browse all jobs</Link></p>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta section">
        <div className="container">
          <div className="cta__grid">
            <div className="cta-card cta-card--candidate">
              <h3>Looking for a Job?</h3>
              <p>Create a profile, upload your resume, and apply to thousands of jobs.</p>
              <Link to="/register?role=candidate" className="cta-card__btn">Get Started →</Link>
            </div>
            <div className="cta-card cta-card--employer">
              <h3>Hiring Talent?</h3>
              <p>Post jobs, manage applications, and find the perfect candidates.</p>
              <Link to="/register?role=employer" className="cta-card__btn">Post a Job →</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
