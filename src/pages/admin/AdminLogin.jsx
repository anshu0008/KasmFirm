import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Button, CircularProgress } from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { UserRoles } from '../../types';

export const AdminLogin = () => {
  const { loginWithGoogleOAuth, isAuthenticated, isLoading, authError, user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const configured = api.auth.isConfigured();

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(user.role === UserRoles.STAFF_ASSOCIATE ? '/admin/insights' : '/admin', {
        replace: true,
      });
    }
  }, [isAuthenticated, navigate, user]);

  const signIn = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await loginWithGoogleOAuth();
    } catch (cause) {
      setError(cause?.message || 'Google sign-in could not be started.');
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#131b2e] flex items-center justify-center p-4 sm:p-6">
      <section className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-9 shadow-2xl border border-slate-200 space-y-6" aria-labelledby="admin-login-title">
        <div className="text-center space-y-2">
          <div aria-hidden="true" className="w-12 h-12 rounded-xl bg-[#00288e] text-white flex items-center justify-center font-bold text-2xl mx-auto">K</div>
          <h1 id="admin-login-title" className="text-2xl font-extrabold text-[#131b2e]">
            KASM &amp; Co. Internal Portal
          </h1>
          <p className="text-xs text-[#565e74]">
            Sign in with an authorized staff Google account.
          </p>
        </div>

        {(error || authError) && <Alert severity="error">{error || authError}</Alert>}
        {!configured && (
          <Alert severity="warning">
            Admin access is unavailable until Supabase is configured by the deployment administrator.
          </Alert>
        )}

        <div className="p-4 rounded-2xl bg-[#f8faff] border border-[#00288e]/15 text-xs text-center">
          <strong className="text-[#00288e]">Google Single Sign-On</strong>
          <p className="text-[#565e74] mt-1">
            Authentication is verified by Supabase. An active staff profile is required after sign-in.
          </p>
        </div>

        <Button
          variant="contained"
          fullWidth
          onClick={signIn}
          disabled={!configured || isLoading || submitting}
          className="bg-[#00288e] text-white py-3.5 rounded-2xl font-bold"
        >
          {isLoading || submitting ? <CircularProgress size={22} color="inherit" /> : 'Sign in with Google'}
        </Button>

        <p className="text-[11px] text-[#565e74] text-center">
          Access attempts are governed by the firm staff directory and database security policies.
        </p>

        <Link to="/" className="text-xs text-[#00288e] font-semibold hover:underline flex justify-center">
          Return to public website
        </Link>
      </section>
    </main>
  );
};
