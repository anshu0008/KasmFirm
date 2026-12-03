import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { KasmAlert, KasmButton, KasmIcon } from '../../components/common/package';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { homePathForRole } from '../../types';
import { LoginPanel } from '../../components/layout/StaffLoginLayout';
import { Bone } from '../../components/ui/Skeleton';
import { friendlyPortalError } from '../../utils/portalErrors';

export const AdminLogin = () => {
  const { loginWithGoogleOAuth, isAuthenticated, isLoading, authError, user } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const configured = api.auth.isConfigured();
  const shownError = !isLoading && (error || authError);

  if (!isLoading && isAuthenticated && user) {
    return <Navigate to={homePathForRole(user.role)} replace />;
  }

  const signInWithGoogle = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await loginWithGoogleOAuth();
    } catch (cause) {
      setError(friendlyPortalError(cause));
      setSubmitting(false);
    }
  };

  return (
    <LoginPanel
      notice={shownError ? <KasmAlert severity="error">{shownError}</KasmAlert> : null}
      action={isLoading ? (
        <Bone height={46} sx={{ borderRadius: '8px' }} />
      ) : (
        <KasmButton
          fullWidth
          variant="contained"
          size="large"
          onClick={signInWithGoogle}
          disabled={!configured || submitting}
          loading={submitting}
          aria-busy={submitting}
          startIcon={<KasmIcon name="log-in" size={18} />}
        >
          Continue with Google
        </KasmButton>
      )}
    />
  );
};
