import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import JobCard from '../components/common/JobCard';
import './JobsPage.css';

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote', 'Freelance'];
const CATEGORIES = ['Technology', 'Marketing', 'Sales', 'Finance', 'Healthcare', 'Education', 'Design', 'Engineering', 'Human Resources', 'Other'];
const EXPERIENCE_LEVELS = ['Entry', 'Mid', 'Senior', 'Lead', 'Executive'];

const JobsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    location: searchParams.get('location') || '',
    jobType: searchParams.get('jobType') || '',
    category: searchParams.get('category') || '',
    experienceLevel: searchParams.get('experienceLevel') || '',
  });

  const [searchInput, setSearchInput] = useState(filters.search);
  const [locationInput, setLocationInput] = useState(filters.location);

  const fetchJobs = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 12 });
      if (filters.search) params.set('search', filters.search);
      if (filters.location) params.set('location', filters.location);
      if (filters.jobType) params.set('jobType', filters.jobType);
      if (filters.category) params.set('category', filters.category);
      if (filters.experienceLevel) params.set('experienceLevel', filters.experienceLevel);

      const { data } = await api.get(`/jobs?${params.toString()}`);
      setJobs(data.jobs);
      setTotal(data.total);
      setPages(data.pages);
      setCurrentPage(data.currentPage);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchJobs(1);
  }, [fetchJobs]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setFilters((f) => ({ ...f, search: searchInput, location: locationInput }));
  };

  const handleFilterChange = (key, value) => {
    setFilters((f) => ({ ...f, [key]: f[key] === value ? '' : value }));
  };

  const clearFilters = () => {
    setFilters({ search: '', location: '', jobType: '', category: '', experienceLevel: '' });
    setSearchInput('');
    setLocationInput('');
  };

  const hasActiveFilters = Object.values(filters).some(Boolean);

  return (
    <div className="jobs-page">
      {/* Search Bar */}
      <div className="jobs-page__search-bar">
        <div className="container">
          <form className="jobs-search-form" onSubmit={handleSearchSubmit}>
            <div className="jobs-search-field">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
              </svg>
              <input
                type="text"
                placeholder="Job title, keywords, or company"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
            <div className="jobs-search-field">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" />
              </svg>
              <input
                type="text"
                placeholder="Location"
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
              />
            </div>
            <button type="submit" className="jobs-search-btn">Search</button>
          </form>
        </div>
      </div>

      <div className="container jobs-page__body">
        {/* Sidebar Filters */}
        <aside className="jobs-sidebar">
          <div className="filter-panel">
            <div className="filter-panel__header">
              <h3>Filters</h3>
              {hasActiveFilters && (
                <button onClick={clearFilters} className="filter-clear-btn">Clear all</button>
              )}
            </div>

            <div className="filter-group">
              <h4>Job Type</h4>
              {JOB_TYPES.map((type) => (
                <label key={type} className="filter-checkbox">
                  <input
                    type="checkbox"
                    checked={filters.jobType === type}
                    onChange={() => handleFilterChange('jobType', type)}
                  />
                  <span>{type}</span>
                </label>
              ))}
            </div>

            <div className="filter-group">
              <h4>Category</h4>
              {CATEGORIES.map((cat) => (
                <label key={cat} className="filter-checkbox">
                  <input
                    type="checkbox"
                    checked={filters.category === cat}
                    onChange={() => handleFilterChange('category', cat)}
                  />
                  <span>{cat}</span>
                </label>
              ))}
            </div>

            <div className="filter-group">
              <h4>Experience Level</h4>
              {EXPERIENCE_LEVELS.map((lvl) => (
                <label key={lvl} className="filter-checkbox">
                  <input
                    type="checkbox"
                    checked={filters.experienceLevel === lvl}
                    onChange={() => handleFilterChange('experienceLevel', lvl)}
                  />
                  <span>{lvl}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Jobs List */}
        <div className="jobs-list">
          <div className="jobs-list__header">
            <h2>
              {loading ? 'Loading...' : `${total} Job${total !== 1 ? 's' : ''} Found`}
            </h2>
            {hasActiveFilters && (
              <div className="active-filters">
                {filters.search && <span className="filter-tag">{filters.search} <button onClick={() => setFilters((f) => ({ ...f, search: '' }))}>×</button></span>}
                {filters.location && <span className="filter-tag">{filters.location} <button onClick={() => setFilters((f) => ({ ...f, location: '' }))}>×</button></span>}
                {filters.jobType && <span className="filter-tag">{filters.jobType} <button onClick={() => setFilters((f) => ({ ...f, jobType: '' }))}>×</button></span>}
                {filters.category && <span className="filter-tag">{filters.category} <button onClick={() => setFilters((f) => ({ ...f, category: '' }))}>×</button></span>}
                {filters.experienceLevel && <span className="filter-tag">{filters.experienceLevel} <button onClick={() => setFilters((f) => ({ ...f, experienceLevel: '' }))}>×</button></span>}
              </div>
            )}
          </div>

          {loading ? (
            <div className="loading-container"><div className="spinner" /></div>
          ) : jobs.length === 0 ? (
            <div className="empty-state">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
              </svg>
              <h3>No jobs found</h3>
              <p>Try adjusting your search or filters</p>
              <button onClick={clearFilters} className="jobs-search-btn" style={{ marginTop: '1rem' }}>Clear Filters</button>
            </div>
          ) : (
            <>
              <div className="jobs-grid">
                {jobs.map((job) => <JobCard key={job.id} job={job} />)}
              </div>

              {/* Pagination */}
              {pages > 1 && (
                <div className="pagination">
                  <button
                    onClick={() => fetchJobs(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="pagination__btn"
                  >
                    ← Prev
                  </button>
                  {Array.from({ length: pages }, (_, i) => i + 1)
                    .filter((p) => p === 1 || p === pages || Math.abs(p - currentPage) <= 2)
                    .map((page, idx, arr) => (
                      <React.Fragment key={page}>
                        {idx > 0 && arr[idx - 1] !== page - 1 && <span className="pagination__dots">…</span>}
                        <button
                          onClick={() => fetchJobs(page)}
                          className={`pagination__btn ${page === currentPage ? 'active' : ''}`}
                        >
                          {page}
                        </button>
                      </React.Fragment>
                    ))}
                  <button
                    onClick={() => fetchJobs(currentPage + 1)}
                    disabled={currentPage === pages}
                    className="pagination__btn"
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobsPage;
