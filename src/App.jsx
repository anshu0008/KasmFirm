import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './services/queryClient';
import { theme } from './theme/theme';
import { AuthProvider } from './context/AuthContext';

// Layouts
import { PublicLayout } from './components/layout/PublicLayout';
import { AdminLayout } from './components/layout/AdminLayout';

// Public Pages
import { Home } from './pages/public/Home';
import { About } from './pages/public/About';
import { Services } from './pages/public/Services';
import { ServiceDetail } from './pages/public/ServiceDetail';
import { Insights } from './pages/public/Insights';
import { InsightDetail } from './pages/public/InsightDetail';
import { Contact } from './pages/public/Contact';

// Admin Pages
import { AdminLogin } from './pages/admin/AdminLogin';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminInsights } from './pages/admin/AdminInsights';
import { AdminInsightEditor } from './pages/admin/AdminInsightEditor';
import { AdminNewsletters } from './pages/admin/AdminNewsletters';
import { AdminNewsletterEditor } from './pages/admin/AdminNewsletterEditor';
import { AdminSubscribers } from './pages/admin/AdminSubscribers';
import { AdminConsultations } from './pages/admin/AdminConsultations';
import { AdminMedia } from './pages/admin/AdminMedia';
import { AdminSettings } from './pages/admin/AdminSettings';
import { PermissionGuard } from './components/auth/PermissionGuard';

// Helper component to scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              {/* Public Facing Pages */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/services" element={<Services />} />
                <Route path="/services/:slug" element={<ServiceDetail />} />
                <Route path="/insights" element={<Insights />} />
                <Route path="/insights/:slug" element={<InsightDetail />} />
                <Route path="/contact" element={<Contact />} />
              </Route>

              {/* Admin Login */}
              <Route path="/admin/login" element={<AdminLogin />} />

              {/* Admin Dashboard Protected Routes */}
              <Route path="/admin" element={<AdminLayout />}>
                <Route
                  index
                  element={
                    <PermissionGuard permission="view_dashboard" fallbackTo="/admin/insights">
                      <AdminDashboard />
                    </PermissionGuard>
                  }
                />
                <Route
                  path="insights"
                  element={
                    <PermissionGuard permission="manage_insights">
                      <AdminInsights />
                    </PermissionGuard>
                  }
                />
                <Route
                  path="insights/new"
                  element={
                    <PermissionGuard permission="manage_insights">
                      <AdminInsightEditor />
                    </PermissionGuard>
                  }
                />
                <Route
                  path="insights/edit/:id"
                  element={
                    <PermissionGuard permission="manage_insights">
                      <AdminInsightEditor />
                    </PermissionGuard>
                  }
                />
                <Route
                  path="newsletters"
                  element={
                    <PermissionGuard permission="manage_newsletters">
                      <AdminNewsletters />
                    </PermissionGuard>
                  }
                />
                <Route
                  path="newsletters/new"
                  element={
                    <PermissionGuard permission="manage_newsletters">
                      <AdminNewsletterEditor />
                    </PermissionGuard>
                  }
                />
                <Route
                  path="newsletters/edit/:id"
                  element={
                    <PermissionGuard permission="manage_newsletters">
                      <AdminNewsletterEditor />
                    </PermissionGuard>
                  }
                />
                <Route
                  path="subscribers"
                  element={
                    <PermissionGuard permission="manage_subscribers">
                      <AdminSubscribers />
                    </PermissionGuard>
                  }
                />
                <Route
                  path="consultations"
                  element={
                    <PermissionGuard permission="manage_consultations">
                      <AdminConsultations />
                    </PermissionGuard>
                  }
                />
                <Route
                  path="media"
                  element={
                    <PermissionGuard permission="manage_media">
                      <AdminMedia />
                    </PermissionGuard>
                  }
                />
                <Route
                  path="settings"
                  element={
                    <PermissionGuard permission="manage_settings">
                      <AdminSettings />
                    </PermissionGuard>
                  }
                />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
