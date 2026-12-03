import React, { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import {
  KasmAlert,
  KasmBox,
  KasmButton,
  KasmIcon,
  KasmStack,
  KasmTypography,
} from '../common/package';
import { api } from '../../services/api';
import { Bone } from '../ui/Skeleton';
import { PortalMark } from './PortalMark';

const points = [
  ['shield-check', 'Sign in with the Google email on your staff profile.'],
  ['key', 'Your role decides which modules you can open.'],
  ['lock', 'Closing the browser ends this session.'],
];

export function LoginPanel({ notice = null, action }) {
  const configured = api.auth.isConfigured();

  return (
    <KasmStack spacing={2} sx={{ width: '100%', minWidth: 0 }}>
      <KasmBox sx={{ display: { md: 'none' } }}>
        <PortalMark />
      </KasmBox>
      <KasmBox sx={{ minWidth: 0 }}>
        <KasmTypography
          id="admin-login-title"
          variant="h3"
          component="h1"
          sx={{ fontWeight: 800, color: 'secondary.main', letterSpacing: '-0.02em', fontSize: 28 }}
        >
          Sign in
        </KasmTypography>
        <KasmTypography color="text.secondary" sx={{ mt: 1, maxWidth: 420 }}>
          Use the Google account whose email is already on the staff list.
        </KasmTypography>
      </KasmBox>
      {!configured && (
        <KasmAlert severity="warning">
          Admin access is unavailable until Supabase is configured.
        </KasmAlert>
      )}
      {notice}
      <KasmBox sx={{ minHeight: 46 }}>{action}</KasmBox>
      <KasmTypography color="text.secondary" sx={{ maxWidth: 420 }}>
        Your staff profile stores your name, email, and role. Sign in with the Google account for that email.
      </KasmTypography>
      <KasmButton component={Link} to="/" variant="text">
        Return to the public website
      </KasmButton>
    </KasmStack>
  );
}

export function StaffLoginLayout({ children }) {
  return (
    <KasmBox
      component="main"
      sx={{
        minHeight: '100vh',
        display: 'flex',
        bgcolor: 'background.default',
        overflowX: 'hidden',
      }}
    >
      <KasmBox
        sx={{
          display: { xs: 'none', md: 'flex' },
          flex: '1 1 46%',
          minWidth: 0,
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 6,
          overflow: 'auto',
          bgcolor: '#131b2e',
          color: 'common.white',
          px: { md: 5, lg: 7 },
          py: { md: 5, lg: 7 },
        }}
      >
        <KasmBox sx={{ minWidth: 0 }}>
          <PortalMark tone="inverse" />
          <KasmTypography
            variant="h3"
            component="p"
            sx={{
              mt: 5,
              fontWeight: 800,
              color: '#ffffff',
              letterSpacing: '-0.02em',
              lineHeight: 1.15,
              fontSize: { md: '2rem', lg: '2.5rem' },
              maxWidth: 440,
            }}
          >
            KASM &amp; Co. staff portal
          </KasmTypography>
          <KasmBox sx={{ width: 56, height: 3, bgcolor: 'gold.main', borderRadius: 1, mt: 2.5 }} />
          <KasmTypography sx={{ mt: 2.5, maxWidth: 420, color: 'rgba(255,255,255,0.78)', lineHeight: 1.7 }}>
            Consultations, insights, and newsletters for authorised firm staff.
          </KasmTypography>
        </KasmBox>
        <KasmStack component="ul" spacing={2} sx={{ listStyle: 'none', p: 0, m: 0 }}>
          {points.map(([icon, point]) => (
            <KasmBox key={point} component="li" sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, minWidth: 0 }}>
              <KasmBox sx={{ color: 'gold.main', flexShrink: 0 }}>
                <KasmIcon name={icon} size={22} />
              </KasmBox>
              <KasmTypography sx={{ color: 'rgba(255,255,255,0.78)', minWidth: 0 }}>{point}</KasmTypography>
            </KasmBox>
          ))}
        </KasmStack>
      </KasmBox>

      <KasmBox
        sx={{
          flex: '1 1 54%',
          minWidth: 0,
          display: 'flex',
          alignItems: { xs: 'flex-start', md: 'center' },
          justifyContent: 'center',
          px: { xs: 2, sm: 4 },
          py: { xs: 4, sm: 6 },
        }}
      >
        <KasmBox component="section" aria-labelledby="admin-login-title" sx={{ width: '100%', maxWidth: 440, minWidth: 0 }}>
          {children}
        </KasmBox>
      </KasmBox>
    </KasmBox>
  );
}

const AdminLogin = lazy(() => import('../../pages/admin/AdminLogin').then((module) => ({
  default: module.AdminLogin,
})));

export function LoginRoute() {
  return (
    <StaffLoginLayout>
      <Suspense fallback={<LoginPanel action={<Bone height={46} sx={{ borderRadius: '8px' }} />} />}>
        <AdminLogin />
      </Suspense>
    </StaffLoginLayout>
  );
}
