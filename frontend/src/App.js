import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/common/PrivateRoute';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

import HomePage from './pages/HomePage';
import JobsPage from './pages/JobsPage';
import JobDetailPage from './pages/JobDetailPage';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

import EmployerDashboard from './pages/employer/EmployerDashboard';
import PostJobPage from './pages/employer/PostJobPage';
import EditJobPage from './pages/employer/EditJobPage';
import ApplicantsPage from './pages/employer/ApplicantsPage';

import CandidateDashboard from './pages/candidate/CandidateDashboard';
import ProfilePage from './pages/candidate/ProfilePage';

import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-wrapper">
          <Navbar />
          <main className="main-content">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/jobs" element={<JobsPage />} />
              <Route path="/jobs/:id" element={<JobDetailPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Employer Protected Routes */}
              <Route
                path="/employer/dashboard"
                element={<PrivateRoute role="employer"><EmployerDashboard /></PrivateRoute>}
              />
              <Route
                path="/employer/post-job"
                element={<PrivateRoute role="employer"><PostJobPage /></PrivateRoute>}
              />
              <Route
                path="/employer/edit-job/:id"
                element={<PrivateRoute role="employer"><EditJobPage /></PrivateRoute>}
              />
              <Route
                path="/employer/applicants/:jobId"
                element={<PrivateRoute role="employer"><ApplicantsPage /></PrivateRoute>}
              />

              {/* Candidate Protected Routes */}
              <Route
                path="/candidate/dashboard"
                element={<PrivateRoute role="candidate"><CandidateDashboard /></PrivateRoute>}
              />
              <Route
                path="/candidate/profile"
                element={<PrivateRoute role="candidate"><ProfilePage /></PrivateRoute>}
              />
            </Routes>
          </main>
          <Footer />
        </div>
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
      </Router>
    </AuthProvider>
  );
}

export default App;
