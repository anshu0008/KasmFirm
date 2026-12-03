import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  KasmBox,
  KasmButton,
  KasmIcon,
  KasmIconButton,
  KasmSkeleton,
  KasmStack,
  KasmTypography,
} from '../common/package';
import { PortalDrawerHeader, ThemeModeToggle } from '../layout/PortalMark';

export function Bone({
  width = '100%',
  height = 16,
  variant = 'rounded',
  sx,
}) {
  return (
    <KasmSkeleton
      variant={variant}
      width={width}
      height={height}
      sx={{
        bgcolor: 'action.hover',
        borderRadius: variant === 'circular' ? '999px' : variant === 'rectangular' ? 0 : '8px',
        ...sx,
      }}
    />
  );
}

const visuallyHidden = {
  position: 'absolute',
  width: 1,
  height: 1,
  p: 0,
  m: -1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
};

export function LoadingRegion({ label = 'Loading', children }) {
  return (
    <KasmBox role="status" aria-live="polite" aria-busy="true">
      <KasmBox component="span" sx={visuallyHidden}>{label}</KasmBox>
      <KasmBox aria-hidden="true">{children}</KasmBox>
    </KasmBox>
  );
}

export function PageSkeleton() {
  return (
    <LoadingRegion label="Loading page">
      <KasmBox
        sx={{
          py: { xs: 7, sm: 8 },
          px: { xs: 2, sm: 4 },
          borderBottom: 1,
          borderColor: 'divider',
          background: (theme) =>
            theme.palette.mode === 'dark'
              ? 'linear-gradient(180deg, #1a2336 0%, #0e1424 100%)'
              : 'linear-gradient(180deg, #eef2f7 0%, #f4f6fb 100%)',
        }}
      >
        <KasmStack spacing={2} sx={{ maxWidth: 800, mx: 'auto', alignItems: 'center' }}>
          <Bone width={148} height={26} sx={{ borderRadius: 999 }} />
          <Bone width="72%" height={44} />
          <Bone width="58%" height={18} />
        </KasmStack>
      </KasmBox>
      <KasmBox sx={{ maxWidth: 1280, mx: 'auto', px: { xs: 2, sm: 4 }, pt: 6, pb: 8 }}>
        <InsightCardsSkeleton count={3} />
      </KasmBox>
    </LoadingRegion>
  );
}

export const adminDrawerWidth = 280;

const sectionLabels = {
  insights: 'Insights & articles',
  media: 'Media library',
  newsletters: 'Newsletter campaigns',
  subscribers: 'Subscribers',
  consultations: 'Consultation inquiries',
  settings: 'Settings',
};

export function sectionLabelFor(pathname) {
  const key = pathname.split('/')[2] || '';
  if (!key) return 'Dashboard';
  return sectionLabels[key] || key.replace(/-/g, ' ');
}

export function AdminToolbar({ mobileOpen = false, onOpenMenu, sectionLabel }) {
  return (
    <>
      <KasmBox sx={{ display: { lg: 'none' }, flexShrink: 0 }}>
        <KasmIconButton
          edge="start"
          aria-label="Open portal menu"
          aria-expanded={mobileOpen}
          onClick={onOpenMenu}
        >
          <KasmIcon name="menu" size={22} />
        </KasmIconButton>
      </KasmBox>
      <KasmTypography variant="body2" noWrap sx={{ minWidth: 0, flex: '1 1 auto', color: 'text.secondary' }}>
        KASM Admin
        <KasmBox component="span" sx={{ mx: 0.75, color: 'text.disabled' }}>/</KasmBox>
        <KasmBox component="span" sx={{ color: 'primary.main', fontWeight: 700 }}>{sectionLabel}</KasmBox>
      </KasmTypography>
      <ThemeModeToggle />
      <KasmBox sx={{ display: { xs: 'none', sm: 'block' }, flexShrink: 0 }}>
        <KasmButton component={Link} to="/" target="_blank" rel="noreferrer" variant="outlined" size="small">
          View live website
        </KasmButton>
      </KasmBox>
    </>
  );
}

const drawerSurfaceSx = {
  width: adminDrawerWidth,
  boxSizing: 'border-box',
  overflowX: 'hidden',
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  bgcolor: '#131b2e',
  color: 'common.white',
};

export function AdminWorkspace({
  mobileOpen = false,
  onDrawerClose,
  drawer,
  toolbar,
  children,
}) {
  return (
    <KasmBox
      sx={{
        display: 'flex',
        width: '100%',
        maxWidth: '100%',
        height: '100vh',
        '@supports (height: 100dvh)': { height: '100dvh' },
        overflow: 'hidden',
        bgcolor: 'background.default',
      }}
    >
      <KasmBox
        component="aside"
        sx={{
          ...drawerSurfaceSx,
          display: { xs: 'none', lg: 'flex' },
          flexShrink: 0,
        }}
      >
        {drawer}
      </KasmBox>
      {mobileOpen && (
        <KasmBox
          onClick={onDrawerClose}
          sx={{
            display: { lg: 'none' },
            position: 'fixed',
            inset: 0,
            zIndex: 1200,
            bgcolor: 'rgba(0,0,0,0.45)',
          }}
        >
          <KasmBox
            component="aside"
            onClick={(event) => event.stopPropagation()}
            sx={drawerSurfaceSx}
          >
            {drawer}
          </KasmBox>
        </KasmBox>
      )}
      <KasmBox sx={{ flex: '1 1 auto', minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        <KasmBox
          component="header"
          sx={{
            flexShrink: 0,
            height: 64,
            minHeight: 64,
            maxHeight: 64,
            borderBottom: 1,
            borderColor: 'divider',
            bgcolor: 'background.paper',
            color: 'text.primary',
            boxSizing: 'border-box',
          }}
        >
          <KasmBox
            sx={{
              height: '100%',
              px: { xs: 1.5, sm: 2.5 },
              gap: 1,
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            {toolbar}
          </KasmBox>
        </KasmBox>
        <KasmBox
          id="admin-main"
          component="main"
          tabIndex={-1}
          sx={{ flex: 1, minWidth: 0, minHeight: 0, overflow: 'auto', p: { xs: 2, sm: 4 } }}
        >
          <KasmBox sx={{ maxWidth: 1200, mx: 'auto', width: '100%', minWidth: 0 }}>
            {children}
          </KasmBox>
        </KasmBox>
      </KasmBox>
    </KasmBox>
  );
}

export function AdminDrawerSkeleton() {
  return (
    <KasmBox sx={{ display: 'flex', flexDirection: 'column', height: '100%' }} aria-hidden="true">
      <KasmBox
        sx={{
          flexShrink: 0,
          height: 64,
          minHeight: 64,
          maxHeight: 64,
          px: 2.5,
          display: 'flex',
          alignItems: 'center',
          borderBottom: '1px solid rgba(255,255,255,0.12)',
          boxSizing: 'border-box',
        }}
      >
        <PortalDrawerHeader />
      </KasmBox>
      <KasmBox sx={{ px: 1.5, py: 2, flex: 1 }}>
        {Array.from({ length: 7 }, (_, index) => (
          <Bone key={index} height={48} sx={{ mb: 0.5, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.08)' }} />
        ))}
      </KasmBox>
      <KasmBox sx={{ p: 2, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <Bone width="72%" height={16} sx={{ bgcolor: 'rgba(255,255,255,0.16)' }} />
        <Bone width="48%" height={12} sx={{ mt: 1, bgcolor: 'rgba(255,255,255,0.1)' }} />
        <KasmBox sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mt: 1.5 }}>
          <Bone width={76} height={32} sx={{ bgcolor: 'rgba(255,255,255,0.1)' }} />
          <Bone width={76} height={32} sx={{ bgcolor: 'rgba(255,255,255,0.1)' }} />
        </KasmBox>
      </KasmBox>
    </KasmBox>
  );
}

export function AdminShellSkeleton() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <KasmBox role="status" aria-live="polite" aria-busy="true">
      <KasmBox component="span" sx={visuallyHidden}>Loading workspace</KasmBox>
      <AdminWorkspace
        mobileOpen={mobileOpen}
        onDrawerClose={() => setMobileOpen(false)}
        drawer={<AdminDrawerSkeleton />}
        toolbar={(
          <AdminToolbar
            mobileOpen={mobileOpen}
            onOpenMenu={() => setMobileOpen(true)}
            sectionLabel={sectionLabelFor(location.pathname)}
          />
        )}
      >
        <AdminContentSkeleton />
      </AdminWorkspace>
    </KasmBox>
  );
}

function PanelSkeleton({ title, children }) {
  return (
    <KasmBox
      sx={{
        p: 2,
        borderRadius: 0.5,
        border: 1,
        borderColor: 'divider',
        bgcolor: 'background.paper',
        minWidth: 0,
      }}
    >
      <KasmStack spacing={2}>
        {title ? <KasmTypography variant="h6" component="h2">{title}</KasmTypography> : null}
        {children}
      </KasmStack>
    </KasmBox>
  );
}

const cellSx = {
  px: 1.5,
  py: 1.25,
  borderBottom: 1,
  borderColor: 'divider',
  textAlign: 'left',
  verticalAlign: 'middle',
};

export function SettingsSkeleton() {
  return (
    <KasmStack spacing={2} sx={{ width: '100%', minWidth: 0, pb: 6 }}>
      <KasmBox sx={{ minWidth: 0 }}>
        <KasmTypography variant="overline" sx={{ color: 'primary.main', fontWeight: 700, letterSpacing: '0.12em' }}>
          Staff portal
        </KasmTypography>
        <KasmTypography variant="h4" component="h1" sx={{ fontWeight: 800, letterSpacing: '-0.02em' }}>
          Settings
        </KasmTypography>
        <KasmTypography variant="body2" color="text.secondary" sx={{ mt: 0.5, maxWidth: 640 }}>
          Add a colleague with the Google email they will use to sign in, then choose their role.
        </KasmTypography>
      </KasmBox>
      <PanelSkeleton title="Add an employee">
        <KasmTypography variant="body2" color="text.secondary">
          Enter the name and the Google email this person will use to sign in.
        </KasmTypography>
        <KasmStack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          {Array.from({ length: 3 }, (_, index) => (
            <KasmBox key={index} sx={{ flex: 1, minWidth: 0, mt: '22px' }}>
              <Bone height={36} />
            </KasmBox>
          ))}
        </KasmStack>
        <Bone width={148} height={42} sx={{ borderRadius: 0.5 }} />
      </PanelSkeleton>
      <PanelSkeleton>
        <StaffDirectorySkeleton />
      </PanelSkeleton>
    </KasmStack>
  );
}

export function StaffDirectorySkeleton() {
  return (
    <KasmBox sx={{ width: '100%', overflowX: 'auto' }}>
      <KasmBox component="table" aria-hidden="true" sx={{ width: '100%', minWidth: 640, borderCollapse: 'collapse' }}>
        <KasmBox component="thead">
          <KasmBox component="tr">
            {['Name', 'Email', 'Role', 'Access'].map((label) => (
              <KasmBox key={label} component="th" sx={{ ...cellSx, textAlign: label === 'Access' ? 'right' : 'left', fontSize: 12, fontWeight: 700 }}>
                {label}
              </KasmBox>
            ))}
          </KasmBox>
        </KasmBox>
        <KasmBox component="tbody">
          {Array.from({ length: 4 }, (_, row) => (
            <KasmBox key={row} component="tr">
              <KasmBox component="td" sx={cellSx}><Bone height={16} width="70%" /></KasmBox>
              <KasmBox component="td" sx={cellSx}><Bone height={16} width="84%" /></KasmBox>
              <KasmBox component="td" sx={cellSx}><Bone height={36} width={168} /></KasmBox>
              <KasmBox component="td" sx={{ ...cellSx, textAlign: 'right' }}><Bone height={32} width={72} sx={{ ml: 'auto' }} /></KasmBox>
            </KasmBox>
          ))}
        </KasmBox>
      </KasmBox>
    </KasmBox>
  );
}

export function AdminModuleSkeleton() {
  return (
    <KasmStack spacing={2} sx={{ width: '100%', minWidth: 0, pb: 6 }} aria-hidden="true">
      <KasmBox>
        <Bone width={280} height={32} sx={{ maxWidth: '100%' }} />
        <Bone width="62%" height={14} sx={{ mt: 1, maxWidth: 420 }} />
      </KasmBox>
      <KasmBox sx={{ border: 1, borderColor: 'divider', borderRadius: 0.5, bgcolor: 'background.paper', overflow: 'hidden', p: 2 }}>
        <KasmStack spacing={2}>
          {Array.from({ length: 6 }, (_, row) => (
            <KasmStack key={row} direction="row" spacing={2}>
              {Array.from({ length: 4 }, (_, column) => (
                <Bone key={column} height={14} width={column === 0 ? '78%' : '58%'} />
              ))}
            </KasmStack>
          ))}
        </KasmStack>
      </KasmBox>
    </KasmStack>
  );
}

export function AdminContentSkeleton() {
  const { pathname } = useLocation();
  if (pathname.startsWith('/admin/settings')) {
    return (
      <LoadingRegion label="Loading settings">
        <SettingsSkeleton />
      </LoadingRegion>
    );
  }
  if (pathname === '/admin' || pathname === '/admin/') {
    return (
      <LoadingRegion label="Loading dashboard">
        <DashboardSkeleton />
      </LoadingRegion>
    );
  }
  if (pathname.startsWith('/admin/media')) {
    return (
      <LoadingRegion label="Loading media">
        <KasmStack spacing={2}>
          <Bone width={220} height={32} />
          <MediaGridSkeleton />
        </KasmStack>
      </LoadingRegion>
    );
  }
  return (
    <LoadingRegion label="Loading page">
      <AdminModuleSkeleton />
    </LoadingRegion>
  );
}

export function InsightCardsSkeleton({ count = 3 }) {
  return (
    <KasmBox sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr', lg: 'repeat(3, 1fr)' }, gap: 4 }}>
      {Array.from({ length: count }, (_, index) => (
        <KasmBox
          key={index}
          sx={{
            borderRadius: 2,
            border: 1,
            borderColor: 'divider',
            bgcolor: 'background.paper',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <KasmBox sx={{ aspectRatio: '16 / 9', width: '100%' }}>
            <Bone variant="rectangular" height="100%" />
          </KasmBox>
          <KasmStack spacing={1.5} sx={{ px: 2.5, pt: 2.5, pb: 2, flex: 1 }}>
            <Bone width="44%" height={14} />
            <KasmStack spacing={0.75}>
              <Bone width="94%" height={20} />
              <Bone width="72%" height={20} />
            </KasmStack>
            <KasmStack spacing={0.75} sx={{ pt: 0.5 }}>
              <Bone height={12} />
              <Bone width="90%" height={12} />
              <Bone width="68%" height={12} />
            </KasmStack>
            <KasmBox
              sx={{
                mt: 'auto',
                pt: 1.5,
                borderTop: 1,
                borderColor: 'divider',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1.5,
              }}
            >
              <KasmStack direction="row" spacing={1.25} sx={{ alignItems: 'center', flex: 1 }}>
                <Bone variant="circular" width={32} height={32} />
                <KasmStack spacing={0.5} sx={{ flex: 1 }}>
                  <Bone width="65%" height={12} />
                  <Bone width="45%" height={10} />
                </KasmStack>
              </KasmStack>
              <Bone width={48} height={14} />
            </KasmBox>
          </KasmStack>
        </KasmBox>
      ))}
    </KasmBox>
  );
}

export function InsightListSkeleton() {
  return (
    <KasmStack spacing={2}>
      {Array.from({ length: 3 }, (_, index) => (
        <KasmBox
          key={index}
          sx={{
            borderRadius: 2,
            border: 1,
            borderColor: 'divider',
            bgcolor: 'background.paper',
            p: 3,
            display: 'flex',
            flexDirection: 'column',
            gap: 1.5,
          }}
        >
          <KasmBox sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
            <Bone width={88} height={20} sx={{ borderRadius: 1 }} />
            <Bone width={48} height={12} />
          </KasmBox>
          <KasmStack spacing={0.75}>
            <Bone width="92%" height={18} />
            <Bone width="68%" height={18} />
          </KasmStack>
          <KasmStack spacing={0.75}>
            <Bone height={12} />
            <Bone width="84%" height={12} />
          </KasmStack>
          <KasmBox
            sx={{
              pt: 1.5,
              borderTop: 1,
              borderColor: 'divider',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Bone width={110} height={12} />
            <Bone width={68} height={14} />
          </KasmBox>
        </KasmBox>
      ))}
    </KasmStack>
  );
}

export function FeaturedInsightSkeleton() {
  return (
    <KasmBox
      sx={{
        borderRadius: 2.5,
        border: 1,
        borderColor: 'divider',
        bgcolor: 'background.paper',
        overflow: 'hidden',
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', lg: '7fr 5fr' },
      }}
    >
      <KasmBox sx={{ aspectRatio: { xs: '16 / 10', lg: 'auto' }, minHeight: { lg: 300 } }}>
        <Bone variant="rectangular" height="100%" />
      </KasmBox>
      <KasmStack spacing={2.5} sx={{ p: { xs: 3, sm: 4.5 }, justifyContent: 'space-between' }}>
        <KasmStack spacing={1.5}>
          <Bone width="52%" height={14} />
          <KasmStack spacing={0.75}>
            <Bone width="92%" height={28} />
            <Bone width="74%" height={28} />
          </KasmStack>
          <KasmStack spacing={0.75}>
            <Bone height={14} />
            <Bone width="90%" height={14} />
            <Bone width="64%" height={14} />
          </KasmStack>
          <KasmStack direction="row" spacing={1} sx={{ pt: 0.5 }}>
            <Bone width={64} height={24} sx={{ borderRadius: 1 }} />
            <Bone width={76} height={24} sx={{ borderRadius: 1 }} />
            <Bone width={58} height={24} sx={{ borderRadius: 1 }} />
          </KasmStack>
        </KasmStack>
        <KasmBox
          sx={{
            pt: 2,
            borderTop: 1,
            borderColor: 'divider',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <KasmStack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Bone variant="circular" width={34} height={34} />
            <KasmStack spacing={0.5}>
              <Bone width={100} height={12} />
              <Bone width={76} height={10} />
            </KasmStack>
          </KasmStack>
          <Bone width={152} height={36} sx={{ borderRadius: '4px' }} />
        </KasmBox>
      </KasmStack>
    </KasmBox>
  );
}

export function InsightDetailSkeleton() {
  return (
    <LoadingRegion label="Loading article">
      <KasmBox
        sx={{
          py: { xs: 5, sm: 6 },
          px: { xs: 2, sm: 4 },
          borderBottom: 1,
          borderColor: 'divider',
          background: (theme) =>
            theme.palette.mode === 'dark'
              ? 'linear-gradient(180deg, #1a2336 0%, #0e1424 100%)'
              : 'linear-gradient(180deg, #eef2f7 0%, #f4f6fb 100%)',
        }}
      >
        <KasmStack spacing={2.5} sx={{ maxWidth: 1120, mx: 'auto', width: '100%' }}>
          <KasmBox sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
            <Bone width={190} height={14} />
            <Bone width={84} height={14} />
          </KasmBox>
          <KasmStack spacing={1.75} sx={{ maxWidth: 840 }}>
            <KasmStack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
              <Bone width={96} height={24} sx={{ borderRadius: 1 }} />
              <Bone width={80} height={14} />
              <Bone width={110} height={14} />
            </KasmStack>
            <Bone width="92%" height={40} />
            <Bone width="70%" height={40} />
            <Bone height={16} />
            <Bone width="86%" height={16} />
          </KasmStack>
          <KasmBox
            sx={{
              pt: 2.5,
              borderTop: 1,
              borderColor: 'divider',
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <KasmStack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <Bone variant="circular" width={44} height={44} />
              <KasmStack spacing={0.75}>
                <Bone width={132} height={14} />
                <Bone width={180} height={12} />
              </KasmStack>
            </KasmStack>
            <KasmStack direction="row" spacing={1}>
              <Bone width={120} height={36} sx={{ borderRadius: '4px' }} />
              <Bone width={164} height={36} sx={{ borderRadius: '4px' }} />
            </KasmStack>
          </KasmBox>
        </KasmStack>
      </KasmBox>

      <KasmBox
        sx={{
          maxWidth: 1120,
          mx: 'auto',
          width: '100%',
          px: { xs: 2, sm: 4 },
          pt: 6,
          pb: 8,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 310px' },
          gap: { xs: 4, lg: 5 },
          alignItems: 'start',
        }}
      >
        <KasmStack spacing={4}>
          <KasmBox sx={{ aspectRatio: '16 / 9', borderRadius: 2, overflow: 'hidden', border: 1, borderColor: 'divider' }}>
            <Bone variant="rectangular" height="100%" />
          </KasmBox>
          <KasmStack spacing={1.5} sx={{ borderRadius: 2, border: 1, borderColor: 'divider', bgcolor: 'background.paper', p: { xs: 3, sm: 4 } }}>
            <Bone width="38%" height={16} />
            <Bone height={14} />
            <Bone width="94%" height={14} />
            <Bone width="82%" height={14} />
          </KasmStack>
          <KasmStack spacing={1.5} sx={{ borderRadius: 2, border: 1, borderColor: 'divider', bgcolor: 'background.paper', p: { xs: 3, sm: 4.5 } }}>
            <Bone height={15} />
            <Bone height={15} />
            <Bone width="96%" height={15} />
            <Bone width="88%" height={15} />
            <Bone height={15} />
            <Bone width="76%" height={15} />
          </KasmStack>
        </KasmStack>

        <KasmStack spacing={2.5} sx={{ display: { xs: 'none', lg: 'flex' } }}>
          <KasmStack spacing={1.25} sx={{ borderRadius: 2, border: 1, borderColor: 'divider', bgcolor: 'background.paper', p: 2.5 }}>
            <Bone width={92} height={12} />
            <Bone width="80%" height={28} />
            <Bone width="72%" height={28} />
            <Bone width="86%" height={28} />
            <Bone width="68%" height={28} />
          </KasmStack>
          <KasmStack spacing={1.5} sx={{ borderRadius: 2, border: 1, borderColor: 'divider', bgcolor: 'background.paper', p: 2.5 }}>
            <Bone width="76%" height={18} />
            <Bone height={12} />
            <Bone width="84%" height={12} />
            <Bone height={36} sx={{ borderRadius: '4px', mt: 0.5 }} />
            <Bone height={34} sx={{ borderRadius: '4px' }} />
          </KasmStack>
        </KasmStack>
      </KasmBox>
    </LoadingRegion>
  );
}

export function DashboardSkeleton() {
  return (
    <KasmStack spacing={4} sx={{ pb: 6, minWidth: 0 }}>
      <KasmBox sx={{ bgcolor: 'background.paper', p: { xs: 3, sm: 4 }, borderRadius: 0.5, border: 1, borderColor: 'divider', display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
        <KasmStack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
          <Bone width={180} height={14} />
          <Bone width="72%" height={36} sx={{ maxWidth: 420 }} />
          <Bone width={56} height={3} sx={{ bgcolor: 'gold.main' }} />
          <Bone width="88%" height={14} sx={{ maxWidth: 520 }} />
        </KasmStack>
        <KasmStack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
          <Bone width={128} height={40} />
          <Bone width={148} height={40} />
        </KasmStack>
      </KasmBox>
      <KasmBox sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(4, 1fr)' }, gap: 2 }}>
        {Array.from({ length: 4 }, (_, index) => (
          <KasmBox key={index} sx={{ borderRadius: 0.5, border: 1, borderColor: 'divider', bgcolor: 'background.paper', p: 3, display: 'flex', justifyContent: 'space-between', gap: 2 }}>
            <KasmStack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
              <Bone width="62%" height={14} />
              <Bone width="46%" height={32} />
              <Bone width="54%" height={12} />
            </KasmStack>
            <Bone width={48} height={48} sx={{ borderRadius: 0.5, flexShrink: 0 }} />
          </KasmBox>
        ))}
      </KasmBox>
      <KasmBox sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '7fr 5fr' }, gap: 2 }}>
        <KasmStack spacing={2} sx={{ borderRadius: 0.5, border: 1, borderColor: 'divider', bgcolor: 'background.paper', p: 3, minWidth: 0 }}>
          <Bone width="46%" height={22} sx={{ maxWidth: 280 }} />
          {Array.from({ length: 4 }, (_, index) => <Bone key={index} height={72} />)}
        </KasmStack>
        <KasmStack spacing={2} sx={{ borderRadius: 0.5, border: 1, borderColor: 'divider', bgcolor: 'background.paper', p: 3, minWidth: 0 }}>
          <Bone width="40%" height={22} sx={{ maxWidth: 220 }} />
          {Array.from({ length: 4 }, (_, index) => <Bone key={index} height={64} />)}
        </KasmStack>
      </KasmBox>
    </KasmStack>
  );
}

export function TableSkeleton({ rows = 6, columns = 5 }) {
  return (
    <KasmStack spacing={2} aria-hidden="true">
      {Array.from({ length: rows }, (_, row) => (
        <KasmStack key={row} direction="row" spacing={2}>
          {Array.from({ length: columns }, (_, column) => (
            <Bone key={column} height={14} width={column === 0 ? '78%' : '58%'} />
          ))}
        </KasmStack>
      ))}
    </KasmStack>
  );
}

export function MediaGridSkeleton() {
  return (
    <KasmBox sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' }, gap: 2 }}>
      {Array.from({ length: 6 }, (_, index) => (
        <KasmBox key={index} sx={{ borderRadius: 0.5, border: 1, borderColor: 'divider', bgcolor: 'background.paper', overflow: 'hidden' }}>
          <Bone variant="rectangular" height={160} />
          <KasmStack spacing={1} sx={{ p: 2 }}>
            <Bone width="70%" height={14} />
            <Bone width="40%" height={12} />
          </KasmStack>
        </KasmBox>
      ))}
    </KasmBox>
  );
}

export function EditorSkeleton() {
  return (
    <LoadingRegion label="Loading editor">
      <KasmStack spacing={2} sx={{ maxWidth: 960, mx: 'auto', pb: 8 }}>
        <Bone width={260} height={32} />
        <KasmStack spacing={2.5} sx={{ borderRadius: 0.5, border: 1, borderColor: 'divider', bgcolor: 'background.paper', p: { xs: 3, sm: 4 } }}>
          <Bone width="36%" height={18} />
          <Bone height={44} />
          <Bone height={44} />
          <KasmBox sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <Bone height={44} />
            <Bone height={44} />
          </KasmBox>
          <Bone height={140} />
        </KasmStack>
      </KasmStack>
    </LoadingRegion>
  );
}
