import React, { Suspense, useMemo, useState } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  KasmBox,
  KasmButton,
  KasmChip,
  KasmIcon,
  KasmSidebar,
  KasmStack,
  KasmTypography,
} from '../common/package';
import { useAuth } from '../../context/AuthContext';
import { useConsultations } from '../../services/query/useApiQueries';
import {
  AdminContentSkeleton,
  AdminDrawerSkeleton,
  AdminToolbar,
  AdminWorkspace,
  adminDrawerWidth,
  sectionLabelFor,
} from '../ui/Skeleton';
import { PortalDrawerHeader } from './PortalMark';

const allNavItems = [
  { label: 'Executive Dashboard', path: '/admin', icon: 'layout-dashboard', permission: 'view_dashboard' },
  { label: 'Insights & Articles', path: '/admin/insights', icon: 'file-text', permission: 'manage_insights' },
  { label: 'Media Library', path: '/admin/media', icon: 'image', permission: 'manage_media' },
  { label: 'Newsletter Campaigns', path: '/admin/newsletters', icon: 'megaphone', permission: 'manage_newsletters' },
  { label: 'Subscribers Database', path: '/admin/subscribers', icon: 'mail-check', permission: 'manage_subscribers' },
  { label: 'Consultation Inquiries', path: '/admin/consultations', icon: 'phone', permission: 'manage_consultations' },
  { label: 'Settings & Security', path: '/admin/settings', icon: 'settings', anyOf: ['manage_settings', 'manage_staff_roles'] },
];

function NewInquiryCount() {
  const { data: consultations = [] } = useConsultations();
  const count = consultations.filter((item) => item.status === 'Open').length;
  if (!count) return null;
  return <KasmChip label={`${count} Open`} size="small" color="warning" />;
}

export const AdminLayout = () => {
  const { user, isAuthenticated, isLoading, logout, hasPermission } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = useMemo(() => (
    allNavItems
      .filter((item) => (
        item.anyOf ? item.anyOf.some((permission) => hasPermission(permission)) : hasPermission(item.permission)
      ))
      .map((item) => (
        item.path === '/admin/settings' && !hasPermission('manage_settings')
          ? { ...item, label: 'Staff' }
          : item
      ))
  ), [hasPermission]);

  const activeItemId = useMemo(() => {
    const match = navItems.find((item) => (
      item.path === '/admin'
        ? location.pathname === '/admin'
        : location.pathname.startsWith(item.path)
    ));
    return match?.path || '';
  }, [location.pathname, navItems]);

  const menuItems = useMemo(() => ([
    {
      id: 'portal',
      label: 'Workspace',
      items: navItems.map((item) => ({
        id: item.path,
        label: item.label,
        icon: <KasmIcon name={item.icon} size={16} />,
        onClick: () => {
          setMobileOpen(false);
          navigate(item.path);
        },
        endIcon: item.permission === 'manage_consultations' ? <NewInquiryCount /> : undefined,
      })),
    },
  ]), [navItems, navigate]);

  if (!isLoading && !isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const drawer = isLoading ? <AdminDrawerSkeleton /> : (
    <KasmSidebar
      tone="portal"
      width={adminDrawerWidth}
      activeItemId={activeItemId}
      menuItems={menuItems}
      header={<PortalDrawerHeader />}
      footer={(
        <KasmBox sx={{ minWidth: 0 }}>
          <KasmTypography variant="body2" noWrap title={user?.name || undefined} sx={{ color: 'common.white', fontWeight: 700 }}>
            {user?.name}
          </KasmTypography>
          <KasmTypography variant="caption" noWrap sx={{ color: 'gold.main', display: 'block' }}>
            {user?.role}
          </KasmTypography>
          <KasmStack direction="row" spacing={1} sx={{ justifyContent: 'space-between', mt: 1.5 }}>
            <KasmButton component={Link} to="/" target="_blank" rel="noreferrer" size="small" variant="text">
              Live site
            </KasmButton>
            <KasmButton size="small" variant="error" onClick={handleLogout}>
              Sign out
            </KasmButton>
          </KasmStack>
        </KasmBox>
      )}
    />
  );

  return (
    <AdminWorkspace
      mobileOpen={mobileOpen}
      onDrawerClose={() => setMobileOpen(false)}
      drawer={drawer}
      toolbar={(
        <AdminToolbar
          mobileOpen={mobileOpen}
          onOpenMenu={() => setMobileOpen(true)}
          sectionLabel={sectionLabelFor(location.pathname)}
        />
      )}
    >
      {isLoading ? (
        <AdminContentSkeleton />
      ) : (
        <Suspense fallback={<AdminContentSkeleton />}>
          <Outlet />
        </Suspense>
      )}
    </AdminWorkspace>
  );
};
