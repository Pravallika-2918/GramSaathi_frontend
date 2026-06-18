import './i18n';
import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';

import Navbar from './components/common/Navbar';
import Sidebar from './components/common/Sidebar';
import Footer from './components/common/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';
import AdminRoute from './components/admin/AdminRoute';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import SchemesPage from './pages/SchemesPage';
import SchemeDetailPage from './pages/SchemeDetailPage';
import EligibilityPage from './pages/EligibilityPage';
import ChatbotPage from './pages/ChatbotPage';
import ScholarshipPage from './pages/ScholarshipPage';
import AgriculturePage from './pages/AgriculturePage';
import DocumentsPage from './pages/DocumentsPage';
import ServiceCentersPage from './pages/ServiceCentersPage';
import ProfilePage from './pages/ProfilePage';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminSchemes from './pages/admin/AdminSchemes';
import AdminUsers from './pages/admin/AdminUsers';

const ADMIN_ROUTES = ['/admin/login', '/admin/dashboard', '/admin/schemes', '/admin/users'];
const NO_SIDEBAR_ROUTES = ['/', '/login', '/register', '/chatbot'];

const AppLayout = () => {
  const location = useLocation();
  const isAdminRoute = ADMIN_ROUTES.some(r => location.pathname.startsWith(r));
  const showSidebar = !isAdminRoute && !NO_SIDEBAR_ROUTES.includes(location.pathname);
  const showNavbar = !isAdminRoute;
  const showFooter = ['/', '/login', '/register'].includes(location.pathname);

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {showNavbar && <Navbar />}
      <div className="flex flex-1">
        {showSidebar && <Sidebar />}
        <main className="flex-1 min-h-0">
          <Routes>
            {/* Public */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/schemes" element={<SchemesPage />} />
            <Route path="/schemes/:id" element={<SchemeDetailPage />} />

            {/* Protected */}
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/eligibility" element={<ProtectedRoute><EligibilityPage /></ProtectedRoute>} />
            <Route path="/chatbot" element={<ProtectedRoute><ChatbotPage /></ProtectedRoute>} />
            <Route path="/scholarships" element={<ProtectedRoute><ScholarshipPage /></ProtectedRoute>} />
            <Route path="/agriculture" element={<ProtectedRoute><AgriculturePage /></ProtectedRoute>} />
            <Route path="/documents" element={<ProtectedRoute><DocumentsPage /></ProtectedRoute>} />
            <Route path="/service-centers" element={<ProtectedRoute><ServiceCentersPage /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

            {/* Admin */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
            <Route path="/admin/schemes" element={<AdminRoute><AdminSchemes /></AdminRoute>} />
            <Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />
          </Routes>
        </main>
      </div>
      {showFooter && <Footer />}
    </div>
  );
};

const App = () => (
  <Router>
    <AuthProvider>
      <LanguageProvider>
        <AppLayout />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { borderRadius: '12px', fontSize: '14px' },
          }}
        />
      </LanguageProvider>
    </AuthProvider>
  </Router>
);

export default App;
