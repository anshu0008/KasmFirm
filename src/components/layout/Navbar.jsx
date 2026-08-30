import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button, IconButton, Menu, MenuItem } from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import { initialServices } from '../../data/mockData';
import { BookConsultationModal } from '../common/BookConsultationModal';

export const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesAnchorEl, setServicesAnchorEl] = useState(null);
  const [consultationModalOpen, setConsultationModalOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'About', path: '/about' },
    { label: 'Services', path: '/services', hasDropdown: true },
    { label: 'Insights', path: '/insights' },
    { label: 'Contact', path: '/contact' },
  ];

  const handleServicesClick = (event) => {
    setServicesAnchorEl(event.currentTarget);
  };

  const handleServicesClose = () => {
    setServicesAnchorEl(null);
  };

  const handleSelectService = (slug) => {
    handleServicesClose();
    navigate(`/services/${slug}`);
  };

  return (
    <>
      {/* Top Pre-Header Bar */}
      <div className="bg-[#131b2e] text-slate-300 text-xs py-2 px-4 sm:px-8 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <div className="flex items-center gap-4 text-[11px] sm:text-xs">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-sm text-[#D4AF37]">verified</span>
              ICAI Registered Firm (FRN: 148920W)
            </span>
            <span className="hidden md:inline-block text-slate-500">•</span>
            <span className="hidden md:flex items-center gap-1">
              <span className="material-symbols-outlined text-sm text-[#3755c3]">location_on</span>
              Mumbai | Navi Mumbai | Thane
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px] sm:text-xs">
            <a href="tel:+912248900123" className="hover:text-white transition-colors flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">call</span>
              +91 (022) 4890-0123
            </a>
            <span className="text-slate-600">|</span>
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/admin"
                  className="bg-[#00288e] text-white px-2.5 py-0.5 rounded font-semibold hover:bg-[#1e40af] transition-colors flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-xs">dashboard</span>
                  Admin Dashboard ({user?.name.split(' ')[0]})
                </Link>
                <button
                  onClick={logout}
                  className="text-slate-400 hover:text-rose-400 text-[11px]"
                  title="Sign out"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/admin/login"
                className="text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-xs">lock</span>
                Employee & Admin Portal
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header
        className={`sticky top-0 z-40 transition-all duration-200 ${
          scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm py-3' : 'bg-[#fbf8ff] py-4'
        } border-b border-[#e3e1eb]`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex items-center justify-between">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-[#00288e] text-white flex items-center justify-center font-bold text-xl shadow-md border-t border-white/20">
              K
            </div>
            <div>
              <div className="font-extrabold text-lg sm:text-xl text-[#131b2e] tracking-tight flex items-center gap-1">
                KASM <span className="text-[#00288e] font-medium">&</span> CO.
              </div>
              <div className="text-[10px] uppercase font-bold tracking-widest text-[#565e74] -mt-1">
                Chartered Accountants
              </div>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path || (link.path !== '/' && location.pathname.startsWith(link.path));
              if (link.hasDropdown) {
                return (
                  <div key={link.path} className="relative">
                    <button
                      id="navbar-services-dropdown"
                      onClick={handleServicesClick}
                      className={`flex items-center gap-1 text-sm font-semibold transition-colors ${
                        isActive ? 'text-[#00288e]' : 'text-[#444653] hover:text-[#00288e]'
                      }`}
                    >
                      <span>Services</span>
                      <span className="material-symbols-outlined text-lg">keyboard_arrow_down</span>
                    </button>
                    <Menu
                      anchorEl={servicesAnchorEl}
                      open={Boolean(servicesAnchorEl)}
                      onClose={handleServicesClose}
                      slotProps={{
                        paper: {
                          style: {
                            width: 320,
                            borderRadius: 12,
                            marginTop: 8,
                            boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                          },
                        },
                      }}
                    >
                      <div className="px-4 py-2 text-xs font-bold uppercase text-[#565e74] border-b border-slate-100">
                        Practice Capabilities
                      </div>
                      {initialServices.map((srv) => (
                        <MenuItem
                          key={srv.id}
                          onClick={() => handleSelectService(srv.slug)}
                          className="py-2.5 flex items-center gap-3 text-sm hover:bg-[#f4f2fc]"
                        >
                          <span className="material-symbols-outlined text-[#00288e] text-lg">
                            {srv.iconName}
                          </span>
                          <div>
                            <div className="font-semibold text-xs text-[#131b2e]">{srv.title}</div>
                            <div className="text-[11px] text-[#757785] line-clamp-1">{srv.badge}</div>
                          </div>
                        </MenuItem>
                      ))}
                      <div className="p-2 border-t border-slate-100 bg-[#f8f9ff]">
                        <Link
                          to="/services"
                          onClick={handleServicesClose}
                          className="text-xs font-bold text-[#00288e] hover:underline flex items-center justify-center gap-1"
                        >
                          View All 8 Practice Areas
                          <span className="material-symbols-outlined text-xs">arrow_forward</span>
                        </Link>
                      </div>
                    </Menu>
                  </div>
                );
              }

              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-sm font-semibold transition-colors relative py-1 ${
                    isActive
                      ? 'text-[#00288e] after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-[#00288e]'
                      : 'text-[#444653] hover:text-[#00288e]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Action CTAs */}
          <div className="hidden sm:flex items-center gap-3">
            <Button
              id="navbar-book-consultation-btn"
              variant="contained"
              onClick={() => setConsultationModalOpen(true)}
              className="bg-[#00288e] hover:bg-[#1e40af] text-white text-xs font-bold px-4 py-2.5 rounded-lg shadow-sm"
              startIcon={<span className="material-symbols-outlined text-base">calendar_add_on</span>}
            >
              Book Consultation
            </Button>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex items-center gap-2 lg:hidden">
            <Button
              size="small"
              variant="contained"
              onClick={() => setConsultationModalOpen(true)}
              className="bg-[#00288e] text-white text-xs font-bold px-3 py-1.5 rounded sm:hidden"
            >
              Consult
            </Button>
            <IconButton
              id="mobile-menu-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-[#131b2e]"
              aria-label="Toggle navigation menu"
            >
              <span className="material-symbols-outlined text-2xl">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </IconButton>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-[#e3e1eb] px-6 py-5 space-y-4 shadow-lg animate-fadeIn">
            {navLinks.map((link) => (
              <div key={link.path}>
                <Link
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-base font-bold text-[#131b2e] hover:text-[#00288e] py-1"
                >
                  {link.label}
                </Link>
              </div>
            ))}
            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
              <Button
                variant="contained"
                fullWidth
                onClick={() => {
                  setMobileMenuOpen(false);
                  setConsultationModalOpen(true);
                }}
                className="bg-[#00288e] text-white font-bold py-2.5 rounded-lg"
              >
                Schedule Partner Consultation
              </Button>
              <Link
                to={isAuthenticated ? '/admin' : '/admin/login'}
                onClick={() => setMobileMenuOpen(false)}
                className="text-center text-xs text-[#565e74] py-1.5 font-semibold hover:text-[#00288e]"
              >
                {isAuthenticated ? 'Go to Admin Dashboard' : 'Employee & Partner Login'}
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Global Consultation Modal */}
      <BookConsultationModal
        open={consultationModalOpen}
        onClose={() => setConsultationModalOpen(false)}
      />
    </>
  );
};
