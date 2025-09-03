import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/authContext';

import LandingPage from './pages/LandingPage';
import AdminLogin from './pages/admin/AdminLogin';
import AdminRegister from './pages/admin/AdminRegister';
import AdminDashboard from './pages/admin/AdminDashboard';
import QuizBuilder from './pages/admin/QuizBuilder';
import ContestantLogin from './pages/contestant/ContestantLogin';
import ContestantRegister from './pages/contestant/ContestantRegister';
import ContestantDashboard from './pages/contestant/ContestantDashboard';
import QuizInterface from './pages/QuizInterface';
import QuizResults from './pages/QuizResults';
import AttemptHistory from './pages/contestant/AttemptHistory';

const ProtectedRoute = ({ children, adminOnly = false, contestantOnly = false }) => {
  const { user, loading, isAdmin, isContestant } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="flex items-center space-x-3">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent"></div>
          <span className="text-gray-600 dark:text-gray-300 font-medium">Loading...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (adminOnly && !isAdmin()) {
    return <Navigate to="/contestant/dashboard" replace />;
  }

  if (contestantOnly && !isContestant()) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
};

// Public Route Component (redirect if already authenticated)
const PublicRoute = ({ children }) => {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="flex items-center space-x-3">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent"></div>
          <span className="text-gray-600 dark:text-gray-300 font-medium">Loading...</span>
        </div>
      </div>
    );
  }

  if (user) {
    return isAdmin() ?
      <Navigate to="/admin/dashboard" replace /> :
      <Navigate to="/contestant/dashboard" replace />;
  }

  return children;
};

// App Content with Routing
const AppContent = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-900 transition-colors duration-300">
      <Routes>
        {/* Public Routes */}
        <Route
          path="/"
          element={
            <PublicRoute>
              <LandingPage />
            </PublicRoute>
          }
        />

        {/* Admin Auth Routes */}
        <Route
          path="/admin/login"
          element={
            <PublicRoute>
              <AdminLogin />
            </PublicRoute>
          }
        />
        <Route
          path="/admin/register"
          element={
            <PublicRoute>
              <AdminRegister />
            </PublicRoute>
          }
        />

        {/* Contestant Auth Routes */}
        <Route
          path="/contestant/login"
          element={
            <PublicRoute>
              <ContestantLogin />
            </PublicRoute>
          }
        />
        <Route
          path="/contestant/register"
          element={
            <PublicRoute>
              <ContestantRegister />
            </PublicRoute>
          }
        />

        {/* Admin Protected Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute adminOnly>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/quiz/create"
          element={
            <ProtectedRoute adminOnly>
              <QuizBuilder />
            </ProtectedRoute>
          }
        />

        {/* Contestant Protected Routes */}
        <Route
          path="/contestant/dashboard"
          element={
            <ProtectedRoute>
              <ContestantDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/contestant/history"
          element={
            <ProtectedRoute>
              <AttemptHistory />
            </ProtectedRoute>
          }
        />

        Shared Protected Routes
        <Route
          path="/quiz/:id"
          element={
            <ProtectedRoute contestantOnly>
              <QuizInterface />
            </ProtectedRoute>
          }
        />
        <Route
          path="/results/:attemptId"
          element={
            <ProtectedRoute contestantOnly>
              <QuizResults />
            </ProtectedRoute>
          }
        />

        {/* Catch all route - redirect to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
};

// Main App Component
const App = () => {
  return (
    <Router>
      <AuthProvider>
        <AppContent />

        {/* Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'var(--bg-elevated, #ffffff)',
              color: 'var(--text-primary, #0a0a0a)',
              border: '1px solid var(--border-primary, #e5e7eb)',
              borderRadius: '12px',
              boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
              fontSize: '14px',
              fontWeight: '500',
            },
            success: {
              iconTheme: {
                primary: '#059669',
                secondary: '#ffffff',
              },
            },
            error: {
              iconTheme: {
                primary: '#dc2626',
                secondary: '#ffffff',
              },
            },
          }}
        />
      </AuthProvider>
    </Router>
  );
};

export default App
