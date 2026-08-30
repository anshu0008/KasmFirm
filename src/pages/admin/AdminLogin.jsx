import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Button,
  TextField,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
} from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import { supabaseClientManager } from '../../services/supabase/supabaseClient';
import { UserRoles } from '../../types';

export const AdminLogin = () => {
  const {
    loginWithGoogle,
    loginWithGoogleOAuth,
    isAuthenticated,
    user,
    staffMembers,
    allowedEmails,
  } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showGoogleChooser, setShowGoogleChooser] = useState(false);
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');
  const [useOtherAccount, setUseOtherAccount] = useState(false);

  const isSupabaseReady = supabaseClientManager.isConfigured();

  // If already authenticated, redirect to role-specific dashboard
  useEffect(() => {
    if (isAuthenticated && user) {
      const destination =
        user.role === UserRoles.STAFF_ASSOCIATE ? '/admin/insights' : '/admin';
      navigate(destination, { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  // Execute Google Authentication with email verification
  const handleGoogleSignIn = async (email, name) => {
    setLoading(true);
    setError(null);
    try {
      const { user: authedUser, redirectPath } = await loginWithGoogle(email, name);
      setShowGoogleChooser(false);
      navigate(redirectPath);
    } catch (err) {
      setError(
        err?.message ||
          'Unauthorized Access: The provided Google account is not present in the firm employee list.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Primary button click: triggers Supabase OAuth if ready, or Google Account selector
  const handleMainGoogleButtonClick = async () => {
    if (isSupabaseReady) {
      setLoading(true);
      setError(null);
      try {
        await loginWithGoogleOAuth();
      } catch (err) {
        setError(err?.message || 'Google OAuth authentication failed.');
      } finally {
        setLoading(false);
      }
    } else {
      setShowGoogleChooser(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#131b2e] flex flex-col justify-center items-center p-4 sm:p-6 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-[#00288e]/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-[#D4AF37]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-9 shadow-2xl border border-slate-200 relative z-10 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-[#00288e] text-white flex items-center justify-center font-bold text-2xl mx-auto shadow-md border-t border-white/20">
            K
          </div>
          <h1 className="text-2xl font-extrabold text-[#131b2e] tracking-tight">
            KASM & Co. Internal Portal
          </h1>
          <p className="text-xs text-[#565e74]">
            Chartered Accountants Management Portal — Employee Sign-In
          </p>
        </div>

        {/* Unauthorized Access / Error Notification */}
        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl space-y-1.5 animate-shake">
            <div className="flex items-center gap-2 text-rose-800 font-bold text-xs">
              <span className="material-symbols-outlined text-base">lock_person</span>
              <span>Unauthorized Access</span>
            </div>
            <p className="text-xs text-rose-700 leading-relaxed">
              {error}
            </p>
          </div>
        )}

        {/* Google Authentication Only */}
        <div className="space-y-4 pt-1">
          <div className="p-4 rounded-2xl bg-[#f8faff] border border-[#00288e]/15 text-xs space-y-1 text-center">
            <div className="font-bold text-[#00288e] flex items-center justify-center gap-1.5">
              <span className="material-symbols-outlined text-base">verified_user</span>
              <span>Google Single Sign-On (SSO)</span>
            </div>
            <p className="text-[#565e74] text-[11px] leading-relaxed">
              Access is restricted strictly to whitelisted KASM & Co. firm employee and partner accounts.
            </p>
          </div>

          <Button
            id="google-sign-in-button"
            variant="contained"
            fullWidth
            onClick={handleMainGoogleButtonClick}
            disabled={loading}
            className="bg-[#00288e] hover:bg-[#1e40af] text-white py-3.5 rounded-2xl font-bold shadow-md hover:shadow-lg flex items-center justify-center gap-3 transition-all transform active:scale-[0.99]"
          >
            {loading ? (
              <CircularProgress size={22} color="inherit" />
            ) : (
              <>
                <svg className="w-5 h-5 bg-white p-0.5 rounded-full" viewBox="0 0 24 24">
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
                <span className="text-sm">Sign in with Google</span>
              </>
            )}
          </Button>

          {/* Quick Helper button to select Google Account */}
          <div className="text-center">
            <button
              type="button"
              onClick={() => setShowGoogleChooser(true)}
              className="text-xs text-[#00288e] hover:underline font-semibold"
            >
              Choose or test a Google Account
            </button>
          </div>
        </div>

        {/* Security & Access Notice */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-[11px] text-[#565e74] space-y-1.5">
          <div className="font-bold text-[#131b2e] flex items-center gap-1.5">
            <span className="material-symbols-outlined text-sm text-[#00288e]">security</span>
            <span>Role-Based Portal Access Policy</span>
          </div>
          <p className="text-[10.5px] leading-relaxed">
            Upon Google authentication, permissions and executive dashboard views are automatically granted based on your registered employee class (Managing Partner, Senior Partner, or Associate CA).
          </p>
        </div>

        <div className="text-center pt-1 border-t border-slate-100">
          <Link to="/" className="text-xs text-[#00288e] font-semibold hover:underline flex items-center justify-center gap-1">
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            <span>Return to Public Website</span>
          </Link>
        </div>
      </div>

      {/* Google Account Chooser Modal (Google SSO Simulation / Selector) */}
      <Dialog
        open={showGoogleChooser}
        onClose={() => !loading && setShowGoogleChooser(false)}
        maxWidth="xs"
        fullWidth
        slotProps={{
          paper: {
            className: 'rounded-3xl p-2 shadow-2xl border border-slate-200',
          },
        }}
      >
        <DialogTitle className="pb-1 text-center">
          <div className="w-8 h-8 mx-auto mb-1.5">
            <svg className="w-full h-full" viewBox="0 0 24 24">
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
          </div>
          <div className="font-bold text-base text-[#131b2e]">Choose a Google Account</div>
          <div className="text-xs text-[#565e74] font-normal mt-0.5">
            to continue to KASM & Co. Management Portal
          </div>
        </DialogTitle>

        <DialogContent className="space-y-3 pt-2">
          {!useOtherAccount ? (
            <div className="space-y-2">
              <div className="text-[11px] font-bold text-[#565e74] uppercase tracking-wider px-1">
                Authorized Firm Employee Accounts:
              </div>

              {staffMembers.map((staff) => (
                <button
                  key={staff.id}
                  type="button"
                  onClick={() => handleGoogleSignIn(staff.email, staff.name)}
                  disabled={loading}
                  className="w-full flex items-center justify-between p-3 rounded-2xl border border-slate-200 hover:border-[#00288e] hover:bg-[#f4f2fc] text-left transition-all group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={staff.avatarUrl}
                      alt={staff.name}
                      className="w-9 h-9 rounded-full object-cover border border-slate-200 flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#131b2e] group-hover:text-[#00288e] truncate">
                        {staff.name}
                      </div>
                      <div className="text-[11px] text-[#565e74] truncate">
                        {staff.email}
                      </div>
                    </div>
                  </div>
                  <Chip
                    label={staff.role}
                    size="small"
                    className="text-[9px] h-5 font-semibold bg-white border border-slate-200 flex-shrink-0 ml-2"
                  />
                </button>
              ))}

              <button
                type="button"
                onClick={() => setUseOtherAccount(true)}
                className="w-full flex items-center gap-3 p-3 rounded-2xl border border-dashed border-slate-300 hover:border-[#00288e] hover:bg-slate-50 text-left transition-all mt-2"
              >
                <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
                  <span className="material-symbols-outlined text-lg">person_add</span>
                </div>
                <div>
                  <div className="text-xs font-bold text-[#131b2e]">Use another Google Account</div>
                  <div className="text-[11px] text-[#565e74]">
                    Test with any custom Google or unauthorized email
                  </div>
                </div>
              </button>
            </div>
          ) : (
            <div className="space-y-3 pt-1">
              <div className="text-xs text-[#565e74]">
                Enter a Google account email to authenticate. Accounts not in the employee whitelist will be denied access.
              </div>

              <TextField
                id="custom-google-email-input"
                label="Google Email Address"
                type="email"
                fullWidth
                size="small"
                value={customGoogleEmail}
                onChange={(e) => setCustomGoogleEmail(e.target.value)}
                placeholder="e.g. employee@kasmco.in or user@gmail.com"
                autoFocus
              />

              <div className="flex gap-2 pt-1">
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => setUseOtherAccount(false)}
                  className="flex-1 text-xs border-slate-300 text-slate-700"
                >
                  Back to List
                </Button>
                <Button
                  variant="contained"
                  size="small"
                  onClick={() => handleGoogleSignIn(customGoogleEmail)}
                  disabled={loading || !customGoogleEmail.trim()}
                  className="flex-1 bg-[#00288e] text-white text-xs font-bold"
                >
                  {loading ? <CircularProgress size={16} color="inherit" /> : 'Authenticate'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>

        <DialogActions className="px-6 pb-4">
          <Button
            size="small"
            onClick={() => setShowGoogleChooser(false)}
            disabled={loading}
            className="text-xs text-slate-500 hover:text-slate-800"
          >
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};
