import React, { lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './services/queryClient';
import { ThemeModeProvider } from './theme/ThemeModeProvider';
import { AuthProvider } from './context/AuthContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { AdminLayout } from './components/layout/AdminLayout';
import { PermissionGuard } from './components/auth/PermissionGuard';
import { LoginRoute } from './components/layout/StaffLoginLayout';

const load = (factory, name) => lazy(() => factory().then((module) => ({ default: module[name] })));
const Home = load(() => import('./pages/public/Home'), 'Home');
const About = load(() => import('./pages/public/About'), 'About');
const Services = load(() => import('./pages/public/Services'), 'Services');
const ServiceDetail = load(() => import('./pages/public/ServiceDetail'), 'ServiceDetail');
const Insights = load(() => import('./pages/public/Insights'), 'Insights');
const InsightDetail = load(() => import('./pages/public/InsightDetail'), 'InsightDetail');
const Contact = load(() => import('./pages/public/Contact'), 'Contact');
const Privacy = load(() => import('./pages/public/LegalDocument'), 'Privacy');
const Terms = load(() => import('./pages/public/LegalDocument'), 'Terms');
const Ethics = load(() => import('./pages/public/LegalDocument'), 'Ethics');
const Unsubscribe = load(() => import('./pages/public/Unsubscribe'), 'Unsubscribe');
const NotFound = load(() => import('./pages/public/NotFound'), 'NotFound');
const AdminHome = load(() => import('./pages/admin/AdminHome'), 'AdminHome');
const AdminInsights = load(() => import('./pages/admin/AdminInsights'), 'AdminInsights');
const AdminInsightEditor = load(() => import('./pages/admin/AdminInsightEditor'), 'AdminInsightEditor');
const AdminNewsletters = load(() => import('./pages/admin/AdminNewsletters'), 'AdminNewsletters');
const AdminNewsletterEditor = load(() => import('./pages/admin/AdminNewsletterEditor'), 'AdminNewsletterEditor');
const AdminSubscribers = load(() => import('./pages/admin/AdminSubscribers'), 'AdminSubscribers');
const AdminConsultations = load(() => import('./pages/admin/AdminConsultations'), 'AdminConsultations');
const AdminMedia = load(() => import('./pages/admin/AdminMedia'), 'AdminMedia');
const AdminSettings = load(() => import('./pages/admin/AdminSettings'), 'AdminSettings');

const routeMeta = {
  '/': ['KASM & Co. | Chartered Accountants & Business Advisors', 'Tax, audit, FEMA, GST and corporate advisory from KASM & Co.'],
  '/about': ['About KASM & Co. | Chartered Accountants', 'Meet the leadership and professional values of KASM & Co.'],
  '/services': ['Advisory Services | KASM & Co.', 'Explore tax, audit, GST, FEMA, transfer pricing and corporate advisory services.'],
  '/insights': ['Financial & Regulatory Insights | KASM & Co.', 'Practical analysis of Indian tax, audit, GST and cross-border regulation.'],
  '/contact': ['Contact KASM & Co.', 'Contact KASM & Co. offices or request a professional consultation.'],
  '/privacy': ['Privacy Policy | KASM & Co.', 'How KASM & Co. handles enquiries, newsletters, staff Google sign-in, and Google Calendar.'],
  '/terms': ['Terms of Service | KASM & Co.', 'Terms for using the KASM & Co. website and staff portal.'],
  '/ethics': ['ICAI Ethics Notice | KASM & Co.', 'ICAI ethics notice for the KASM & Co. website. FRN 148920W.'],
  '/unsubscribe': ['Newsletter Preferences | KASM & Co.', 'Manage KASM & Co. newsletter delivery preferences.'],
};

function RouteEffects() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    const basePath = pathname.startsWith('/services/') ? '/services'
      : pathname.startsWith('/insights/') ? '/insights'
        : pathname;
    const [title, description] = routeMeta[basePath] || [
      'KASM & Co. | Chartered Accountants',
      'KASM & Co. Chartered Accountants and business advisors.',
    ];
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('link[rel="canonical"]')?.setAttribute(
      'href',
      `${window.location.origin}${pathname}`,
    );
    document.querySelector('meta[name="robots"]')?.setAttribute(
      'content',
      pathname.startsWith('/admin') ? 'noindex,nofollow' : 'index,follow',
    );
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeModeProvider>
        <AuthProvider>
          <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || undefined}>
            <RouteEffects />
            <Routes>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/services" element={<Services />} />
                <Route path="/services/:slug" element={<ServiceDetail />} />
                <Route path="/insights" element={<Insights />} />
                <Route path="/insights/:slug" element={<InsightDetail />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/ethics" element={<Ethics />} />
                <Route path="/unsubscribe" element={<Unsubscribe />} />
                <Route path="*" element={<NotFound />} />
              </Route>
                <Route path="/admin/login" element={<LoginRoute />} />
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminHome />} />
                  <Route path="insights" element={<PermissionGuard permission="manage_insights"><AdminInsights /></PermissionGuard>} />
                  <Route path="insights/new" element={<PermissionGuard permission="manage_insights"><AdminInsightEditor /></PermissionGuard>} />
                  <Route path="insights/edit/:id" element={<PermissionGuard permission="manage_insights"><AdminInsightEditor /></PermissionGuard>} />
                  <Route path="newsletters" element={<PermissionGuard permission="manage_newsletters"><AdminNewsletters /></PermissionGuard>} />
                  <Route path="newsletters/new" element={<PermissionGuard permission="manage_newsletters"><AdminNewsletterEditor /></PermissionGuard>} />
                  <Route path="newsletters/edit/:id" element={<PermissionGuard permission="manage_newsletters"><AdminNewsletterEditor /></PermissionGuard>} />
                  <Route path="subscribers" element={<PermissionGuard permission="manage_subscribers"><AdminSubscribers /></PermissionGuard>} />
                  <Route path="consultations" element={<PermissionGuard permission="manage_consultations"><AdminConsultations /></PermissionGuard>} />
                  <Route path="media" element={<PermissionGuard permission="manage_media"><AdminMedia /></PermissionGuard>} />
                  <Route path="settings" element={<PermissionGuard anyOf={['manage_settings', 'manage_staff_roles']}><AdminSettings /></PermissionGuard>} />
                  <Route path="*" element={<Navigate to="/admin" replace />} />
                </Route>
              </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ThemeModeProvider>
    </QueryClientProvider>
  );
}
