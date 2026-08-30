import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button, TextField, Alert, CircularProgress } from '@mui/material';
import { useAuth } from '../../context/AuthContext';

export const AdminLogin = () => {
  const { loginWithGoogle, isAuthenticated, allowedEmails } = useAuth();
  const navigate = useNavigate();
  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleDefaultAdminLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await loginWithGoogle();
      navigate('/admin');
    } catch (err) {
      setError(err?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomGoogleLogin = async (e) => {
    e.preventDefault();
    if (!customEmail) {
      setError('Please enter your firm email.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const emailLower = customEmail.trim().toLowerCase();
      // Check allowlist
      const isAllowed = allowedEmails.some((allowed) => allowed.toLowerCase() === emailLower);
      if (!isAllowed) {
        setError(`Access Denied: ${customEmail} is not on the authorized staff whitelist. Please use anshuagrawal437@gmail.com or contact Managing Partner.`);
        setLoading(false);
        return;
      }

      await loginWithGoogle(emailLower, customName || 'Authorized CA Partner');
      navigate('/admin');
    } catch (err) {
      setError(err?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#131b2e] flex flex-col justify-center items-center p-4 sm:p-6 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-[#00288e]/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-[#D4AF37]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-white rounded-3xl p-8 sm:p-10 shadow-2xl border border-slate-200 relative z-10 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-[#00288e] text-white flex items-center justify-center font-bold text-2xl mx-auto shadow-md border-t border-white/20">
            K
          </div>
          <h1 className="text-2xl font-extrabold text-[#131b2e] tracking-tight">
            KASM & Co. Admin Portal
          </h1>
          <p className="text-xs text-[#565e74]">
            Authorized Staff & Chartered Accountant Management System
          </p>
        </div>

        {error && (
          <Alert severity="error" className="text-xs">
            {error}
          </Alert>
        )}

        {/* Primary One-Click Google Auth for Managing Partner */}
        <div className="space-y-3">
          <Button
            id="google-one-click-login-btn"
            variant="contained"
            fullWidth
            onClick={handleDefaultAdminLogin}
            disabled={loading}
            className="bg-[#00288e] hover:bg-[#1e40af] text-white py-3 rounded-xl font-bold shadow flex items-center justify-center gap-3 transition-all"
          >
            {loading ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              <>
                {/* Google Vector Icon */}
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.35 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.35 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                  />
                </svg>
                <span>Sign in with Google (Anshu Agrawal)</span>
              </>
            )}
          </Button>
          <p className="text-[11px] text-center text-[#757785]">
            Auto-authenticates with Managing Partner credentials
          </p>
        </div>

        {/* Divider */}
        <div className="relative flex items-center justify-center">
          <div className="border-t border-slate-200 w-full" />
          <span className="bg-white px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Or Alternate Firm Account
          </span>
        </div>

        {/* Alternate Email Sign In */}
        <form onSubmit={handleCustomGoogleLogin} className="space-y-3">
          <TextField
            id="admin-login-email"
            label="Google Workspace Email"
            type="email"
            fullWidth
            size="small"
            value={customEmail}
            onChange={(e) => setCustomEmail(e.target.value)}
            placeholder="name@kasmco.in"
          />
          <TextField
            id="admin-login-name"
            label="Staff Name (Optional)"
            fullWidth
            size="small"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder="e.g. CA Rajesh Kumar"
          />
          <Button
            type="submit"
            variant="outlined"
            fullWidth
            disabled={loading}
            className="border-[#00288e] text-[#00288e] hover:bg-[#dae2fd]/30 py-2.5 rounded-xl font-bold text-xs"
          >
            Authorize Custom Account
          </Button>
        </form>

        {/* Whitelist Info Box */}
        <div className="bg-[#f4f2fc] p-3 rounded-xl text-[11px] text-[#565e74] space-y-1">
          <div className="font-bold text-[#131b2e]">Authorized Whitelist:</div>
          <div>• anshuagrawal437@gmail.com (Managing Partner)</div>
          <div>• nainit.savla@kasmco.in, rajesh.k@kasmco.in, megha.d@kasmco.in</div>
        </div>

        <div className="text-center pt-2">
          <Link to="/" className="text-xs text-[#00288e] font-semibold hover:underline">
            ← Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
};
