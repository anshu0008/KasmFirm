import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  KasmBox,
  KasmButton,
  KasmIcon,
  KasmIconButton,
  KasmMenus,
  KasmStack,
  KasmTypography,
} from '../common/package';
import { useAuth } from '../../context/AuthContext';
import { useConsultationModal } from '../../context/ConsultationModalContext';
import { initialServices } from '../../data/mockData';
import { publicColumnSx } from './publicRhythm';
import { ThemeModeToggle } from './PortalMark';

const navLinks = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Services', path: '/services', hasDropdown: true },
  { label: 'Insights', path: '/insights' },
  { label: 'Contact', path: '/contact' },
];

export const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const { openConsultation } = useConsultationModal();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesAnchorEl, setServicesAnchorEl] = useState(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleServicesClose = () => setServicesAnchorEl(null);

  const serviceMenuItems = [
    ...initialServices.map((srv) => ({
      id: srv.id,
      content: (
        <KasmBox sx={{ pl: 0.5 }}>
          <KasmTypography sx={{ fontWeight: 700, fontSize: 12, color: 'text.primary' }}>
            {srv.title}
          </KasmTypography>
          <KasmTypography sx={{ fontSize: 11, color: 'text.disabled' }}>{srv.badge}</KasmTypography>
        </KasmBox>
      ),
      icon: (
        <KasmBox
          sx={{
            width: 34,
            height: 34,
            borderRadius: 1,
            bgcolor: 'secondary.light',
            color: 'primary.main',
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
          }}
        >
          <KasmIcon name={srv.iconName} size={17} />
        </KasmBox>
      ),
      onClick: () => {
        handleServicesClose();
        navigate(`/services/${srv.slug}`);
      },
    })),
    {
      id: 'services-all',
      divider: false,
      content: (
        <KasmTypography
          sx={{
            fontSize: 12,
            fontWeight: 800,
            color: 'primary.main',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.5,
            width: '100%',
            justifyContent: 'center',
          }}
        >
          View All 8 Practice Areas
          <KasmIcon name="arrow-right" size={14} />
        </KasmTypography>
      ),
      onClick: () => {
        handleServicesClose();
        navigate('/services');
      },
    },
  ];

  return (
    <>
      <KasmBox
        sx={{
          bgcolor: '#131b2e',
          color: 'rgba(203, 213, 225, 0.95)',
          py: 1,
          borderBottom: '1px solid',
          borderColor: 'rgba(51, 65, 85, 0.9)',
        }}
      >
        <KasmStack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          sx={{
            ...publicColumnSx,
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <KasmStack direction="row" spacing={2} sx={{ alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
            <KasmStack direction="row" spacing={0.5} sx={{ alignItems: 'center', fontSize: { xs: 11, sm: 12 } }}>
              <KasmIcon name="badge-check" size={14} />
              <KasmTypography component="span" sx={{ fontSize: 'inherit', color: 'inherit' }}>
                ICAI Registered Firm (FRN: 148920W)
              </KasmTypography>
            </KasmStack>
            <KasmTypography
              component="span"
              sx={{ display: { xs: 'none', md: 'inline' }, color: 'rgba(100,116,139,1)', fontSize: 12 }}
            >
              •
            </KasmTypography>
            <KasmStack
              direction="row"
              spacing={0.5}
              sx={{ alignItems: 'center', display: { xs: 'none', md: 'flex' }, fontSize: 12 }}
            >
              <KasmIcon name="map-pin" size={14} />
              <KasmTypography component="span" sx={{ fontSize: 'inherit', color: 'inherit' }}>
                Civil Lines | Shankar Nagar | VIP Road
              </KasmTypography>
            </KasmStack>
          </KasmStack>

          <KasmStack direction="row" spacing={1.5} sx={{ alignItems: 'center', fontSize: { xs: 11, sm: 12 } }}>
            <KasmBox
              component="a"
              href="tel:+9177148900123"
              sx={{
                color: 'inherit',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.5,
                '&:hover': { color: 'common.white' },
              }}
            >
              <KasmIcon name="phone" size={14} />
              +91 (0771) 4890-0123
            </KasmBox>
            <KasmTypography component="span" sx={{ color: 'rgba(71,85,105,1)', fontSize: 'inherit' }}>
              |
            </KasmTypography>
            {isAuthenticated ? (
              <KasmStack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <KasmBox
                  component={Link}
                  to="/admin"
                  sx={{
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    px: 1.25,
                    py: 0.25,
                    borderRadius: 0.5,
                    fontWeight: 700,
                    fontSize: 'inherit',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.5,
                    '&:hover': { bgcolor: 'primary.dark' },
                  }}
                >
                  <KasmIcon name="layout-dashboard" size={14} />
                  Admin Dashboard ({user?.name?.split(' ')[0]})
                </KasmBox>
                <KasmBox
                  component="button"
                  type="button"
                  onClick={logout}
                  title="Sign out"
                  sx={{
                    border: 0,
                    background: 'none',
                    color: 'rgba(148,163,184,1)',
                    fontSize: 11,
                    cursor: 'pointer',
                    p: 0,
                    '&:hover': { color: 'error.light' },
                  }}
                >
                  Logout
                </KasmBox>
              </KasmStack>
            ) : (
              <KasmBox
                component={Link}
                to="/admin/login"
                sx={{
                  color: 'rgba(148,163,184,1)',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.5,
                  '&:hover': { color: 'rgba(226,232,240,1)' },
                }}
              >
                <KasmIcon name="lock" size={14} />
                Employee & Admin Portal
              </KasmBox>
            )}
          </KasmStack>
        </KasmStack>
      </KasmBox>

      <KasmBox
        component="header"
        sx={(theme) => ({
          position: 'sticky',
          top: 0,
          zIndex: 40,
          transition: 'background-color 0.2s ease, box-shadow 0.2s ease, padding 0.2s ease',
          py: scrolled ? 1.5 : 2,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: scrolled
            ? theme.palette.mode === 'dark'
              ? 'rgba(14,20,36,0.92)'
              : 'rgba(255,255,255,0.95)'
            : 'background.default',
          backdropFilter: scrolled ? 'blur(12px)' : 'none',
          boxShadow: scrolled ? '0 1px 8px rgba(15,23,42,0.06)' : 'none',
        })}
      >
        <KasmStack
          direction="row"
          spacing={2}
          sx={{
            ...publicColumnSx,
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <KasmBox
            component={Link}
            to="/"
            sx={{ display: 'flex', alignItems: 'center', gap: 1.5, textDecoration: 'none', minWidth: 0 }}
          >
            <KasmBox
              sx={{
                width: 40,
                height: 40,
                borderRadius: 1.5,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                display: 'grid',
                placeItems: 'center',
                fontWeight: 800, lineHeight: 1.3,
                fontSize: 20,
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2)',
                flexShrink: 0,
              }}
            >
              K
            </KasmBox>
            <KasmBox sx={{ minWidth: 0 }}>
              <KasmTypography
                sx={{
                  fontWeight: 800,
                  fontSize: { xs: 16, sm: 18 },
                  letterSpacing: '-0.02em',
                  color: 'secondary.main',
                  lineHeight: 1.1,
                }}
              >
                KASM{' '}
                <KasmBox component="span" sx={{ color: 'primary.main', fontWeight: 500 }}>
                  &
                </KasmBox>{' '}
                CO.
              </KasmTypography>
              <KasmTypography
                sx={{
                  fontSize: 10,
                  fontWeight: 800,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: 'text.secondary',
                  mt: '-2px',
                }}
              >
                Chartered Accountants
              </KasmTypography>
            </KasmBox>
          </KasmBox>

          <KasmBox
            component="nav"
            sx={{ display: { xs: 'none', lg: 'flex' }, alignItems: 'center', gap: 4 }}
          >
            {navLinks.map((link) => {
              const isActive =
                location.pathname === link.path ||
                (link.path !== '/' && location.pathname.startsWith(link.path));

              if (link.hasDropdown) {
                return (
                  <KasmBox key={link.path}>
                    <KasmBox
                      component="button"
                      id="navbar-services-dropdown"
                      type="button"
                      onClick={(event) => setServicesAnchorEl(event.currentTarget)}
                      sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 0.5,
                        border: 0,
                        background: 'none',
                        cursor: 'pointer',
                        p: 0,
                        fontSize: 14,
                        fontWeight: 700,
                        color: isActive ? 'primary.main' : 'text.primary',
                        '&:hover': { color: 'primary.main' },
                      }}
                    >
                      Services
                      <KasmIcon name="chevron-down" size={16} />
                    </KasmBox>
                    <KasmMenus
                      id="navbar-services-menu"
                      anchorEl={servicesAnchorEl}
                      open={Boolean(servicesAnchorEl)}
                      onClose={handleServicesClose}
                      items={serviceMenuItems}
                      elevation={3}
                    />
                  </KasmBox>
                );
              }

              return (
                <KasmTypography
                  key={link.path}
                  component={Link}
                  to={link.path}
                  sx={{
                    fontSize: 14,
                    fontWeight: 700,
                    textDecoration: 'none',
                    color: isActive ? 'primary.main' : 'text.primary',
                    position: 'relative',
                    py: 0.5,
                    '&:hover': { color: 'primary.main' },
                    ...(isActive && {
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        left: 0,
                        bottom: 0,
                        width: '100%',
                        height: 2,
                        bgcolor: 'primary.main',
                      },
                    }),
                  }}
                >
                  {link.label}
                </KasmTypography>
              );
            })}
          </KasmBox>

          <KasmStack direction="row" spacing={{ xs: 1, sm: 1.5 }} sx={{ alignItems: 'center' }}>
            <ThemeModeToggle />
            <KasmButton
              id="navbar-book-consultation-btn"
              variant="contained"
              size="small"
              onClick={() => openConsultation()}
              startIcon={<KasmIcon name="calendar-plus" size={16} />}
            >
              <KasmBox component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>
                Consult
              </KasmBox>
              <KasmBox component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                Book Consultation
              </KasmBox>
            </KasmButton>
            <KasmBox sx={{ display: { xs: 'block', lg: 'none' } }}>
              <KasmIconButton
                id="mobile-menu-toggle-btn"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation"
              >
                <KasmIcon name={mobileMenuOpen ? 'x' : 'menu'} size={22} />
              </KasmIconButton>
            </KasmBox>
          </KasmStack>
        </KasmStack>

        {mobileMenuOpen && (
          <KasmStack
            id="mobile-navigation"
            spacing={2}
            sx={{
              display: { xs: 'flex', lg: 'none' },
              ...publicColumnSx,
              bgcolor: 'background.paper',
              borderTop: 1,
              borderColor: 'divider',
              py: 2.5,
              boxShadow: 3,
            }}
          >
            {navLinks.map((link) => (
              <KasmTypography
                key={link.path}
                component={Link}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                sx={{
                  fontSize: 16,
                  fontWeight: 800,
                  color: 'secondary.main',
                  textDecoration: 'none',
                  py: 0.5,
                  '&:hover': { color: 'primary.main' },
                }}
              >
                {link.label}
              </KasmTypography>
            ))}
            <KasmBox sx={{ pt: 1, borderTop: 1, borderColor: 'divider' }}>
              <KasmTypography
                component={Link}
                to={isAuthenticated ? '/admin' : '/admin/login'}
                onClick={() => setMobileMenuOpen(false)}
                sx={{
                  display: 'block',
                  textAlign: 'center',
                  fontSize: 12,
                  fontWeight: 700,
                  color: 'text.secondary',
                  textDecoration: 'none',
                  py: 0.75,
                  '&:hover': { color: 'primary.main' },
                }}
              >
                {isAuthenticated ? 'Go to Admin Dashboard' : 'Employee & Partner Login'}
              </KasmTypography>
            </KasmBox>
          </KasmStack>
        )}
      </KasmBox>
    </>
  );
};
