import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { useTokenRefresh } from './hooks/useTokenRefresh';
import ProtectedRoute from './components/ProtectedRoute';
import PublicLayout from './components/Layout/PublicLayout';
import AdminLayout from './components/Layout/AdminLayout';

// Lazy load components for code splitting
const HomePage = React.lazy(() => import('./pages/HomePage'));
const AboutPage = React.lazy(() => import('./pages/AboutPage'));
const AcademicsPage = React.lazy(() => import('./pages/AcademicsPage'));
const AdmissionsPage = React.lazy(() => import('./pages/AdmissionsPage'));
const LoginPage = React.lazy(() => import('./pages/LoginPage'));
const DashboardPage = React.lazy(() => import('./pages/admin/DashboardPage'));
const ClassManagementPage = React.lazy(() => import('./pages/admin/ClassManagementPage'));
const CMSPage = React.lazy(() => import('./pages/admin/CMSPage'));

// Loading component
const LoadingSpinner: React.FC = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    <span className="ml-3 text-gray-600">Loading...</span>
  </div>
);

const AppContent: React.FC = () => {
  useTokenRefresh();

  return (
    <div className="App">
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="academics" element={<AcademicsPage />} />
            <Route path="admissions" element={<AdmissionsPage />} />
          </Route>
          
          {/* Login Route (standalone) */}
          <Route path="/login" element={<LoginPage />} />
          
          {/* Protected Admin Routes */}
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="classes" element={<ClassManagementPage />} />
            <Route path="cms" element={<CMSPage />} />
            <Route path="assignments" element={<div className="p-6">Assignments - Coming Soon</div>} />
            <Route path="resources" element={<div className="p-6">Resources - Coming Soon</div>} />
            <Route path="announcements" element={<div className="p-6">Announcements - Coming Soon</div>} />
          </Route>
        </Routes>
      </Suspense>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;
