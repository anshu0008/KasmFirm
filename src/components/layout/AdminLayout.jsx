import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

export const AdminLayout = () => {
  const { user, isAuthenticated, isLoading, logout, hasPermission } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [newInquiriesCount, setNewInquiriesCount] = useState(0);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/admin/login', { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  useEffect(() => {
    const fetchCounts = async () => {
      const cons = await api.consultations.getAll();
      const newItems = cons.filter((c) => c.status === 'New').length;
      setNewInquiriesCount(newItems);
    };
    fetchCounts();
  }, [location.pathname]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fbf8ff]">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-[#00288e] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-[#131b2e]">Authenticating Firm Staff...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const allNavItems = [
    { label: 'Executive Dashboard', path: '/admin', icon: 'dashboard', permission: 'view_dashboard' },
    { label: 'Insights & Articles', path: '/admin/insights', icon: 'article', permission: 'manage_insights' },
    { label: 'Media Library', path: '/admin/media', icon: 'photo_library', permission: 'manage_media' },
    { label: 'Newsletter Campaigns', path: '/admin/newsletters', icon: 'campaign', permission: 'manage_newsletters' },
    { label: 'Subscribers Database', path: '/admin/subscribers', icon: 'mark_email_read', permission: 'manage_subscribers' },
    {
      label: 'Consultation Inquiries',
      path: '/admin/consultations',
      icon: 'contact_phone',
      badge: newInquiriesCount > 0 ? `${newInquiriesCount} New` : undefined,
      permission: 'manage_consultations',
    },
    { label: 'Settings & Security', path: '/admin/settings', icon: 'settings', permission: 'manage_settings' },
  ];

  const navItems = allNavItems.filter((item) => !item.permission || hasPermission(item.permission));

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#f4f2fc] flex">
      {/* Sidebar for Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#131b2e] text-slate-300 border-r border-slate-800">
        {/* Brand */}
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#00288e] text-white flex items-center justify-center font-bold text-lg shadow-md border-t border-white/20">
            K
          </div>
          <div>
            <div className="font-extrabold text-base text-white tracking-tight leading-tight">
              KASM <span className="text-[#3755c3]">&</span> CO.
            </div>
            <div className="text-[9px] uppercase font-bold tracking-widest text-[#D4AF37]">
              Content & Newsletter Admin
            </div>
          </div>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 px-3 py-6 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const isExact = location.pathname === item.path;
            const isSub = item.path !== '/admin' && location.pathname.startsWith(item.path);
            const active = isExact || isSub;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                  active
                    ? 'bg-[#00288e] text-white shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`material-symbols-outlined text-lg ${active ? 'text-[#D4AF37]' : 'text-slate-400'}`}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="bg-amber-400 text-[#131b2e] text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User Profile Card */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-3 mb-3">
            <img
              src={user?.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
              alt={user?.name}
              className="w-9 h-9 rounded-full object-cover border border-slate-700"
            />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-white truncate">{user?.name}</div>
              <div className="text-[10px] text-[#D4AF37] font-semibold truncate">{user?.role}</div>
            </div>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800">
            <Link to="/" target="_blank" className="hover:text-white flex items-center gap-1">
              <span className="material-symbols-outlined text-xs">open_in_new</span>
              Live Website
            </Link>
            <button
              onClick={handleLogout}
              className="text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-xs">logout</span>
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-[#e3e1eb] px-4 sm:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              id="admin-mobile-toggle"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
              aria-label="Open admin menu"
            >
              <span className="material-symbols-outlined text-2xl">menu</span>
            </button>
            <div>
              <div className="text-xs text-[#565e74] flex items-center gap-1.5">
                <span>KASM Admin</span>
                <span>/</span>
                <span className="text-[#00288e] font-semibold capitalize">
                  {location.pathname.split('/')[2] || 'Dashboard'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#c4c5d5] text-xs font-semibold text-[#1a1b22] hover:bg-[#f4f2fc] transition-colors"
            >
              <span className="material-symbols-outlined text-sm">visibility</span>
              View Live Website
            </Link>

            <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs text-slate-500 font-medium hidden sm:inline">System Active</span>
            </div>
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#131b2e] text-slate-300 p-4 border-b border-slate-800 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between px-3 py-2 rounded text-xs font-semibold ${
                  location.pathname === item.path ? 'bg-[#00288e] text-white' : 'text-slate-400'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm">{item.icon}</span>
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="bg-amber-400 text-[#131b2e] text-[10px] font-bold px-1.5 py-0.5 rounded">
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}
            <div className="pt-3 border-t border-slate-800 flex justify-between items-center text-xs">
              <Link to="/" target="_blank" className="text-slate-400">Visit Live Site</Link>
              <button onClick={handleLogout} className="text-rose-400 font-semibold">Sign Out</button>
            </div>
          </div>
        )}

        {/* Outlet for Admin Pages */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
