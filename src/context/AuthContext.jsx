import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../services/api';
import { DefaultRolePermissions, UserRoles } from '../types';
import { friendlyPortalError } from '../utils/portalErrors';

const AuthContext = createContext(undefined);

function toAuthUser(sessionUser, profile) {
  return {
    id: sessionUser.id,
    staffId: profile.id,
    name: profile.name,
    email: profile.email,
    profileImage: profile.avatarUrl || sessionUser.user_metadata?.avatar_url || '',
    role: profile.role,
    permissions: profile.permissions || [],
    createdAt: profile.createdAt,
    lastLoginAt: new Date().toISOString(),
  };
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const knownUserId = useRef(null);
  const inflight = useRef(null);
  const latestSession = useRef(null);
  const resumeGuard = useRef(false);

  const clearAuth = useCallback(() => {
    knownUserId.current = null;
    inflight.current = null;
    latestSession.current = null;
    setUser(null);
  }, []);

  const resolveSession = useCallback(async (session) => {
    if (!session?.user) {
      clearAuth();
      return;
    }
    if (knownUserId.current === session.user.id) return;
    if (inflight.current?.id === session.user.id) return inflight.current.promise;

    const promise = (async () => {
      let profile = await api.staff.getCurrentProfile(session.user.id);
      if (!profile) {
        try {
          profile = await api.staff.linkMyProfile();
        } catch (error) {
          await api.auth.signOut();
          clearAuth();
          throw error;
        }
      }
      if (!profile || profile.status !== 'Active') {
        await api.auth.signOut();
        clearAuth();
        throw new Error('This sign-in is not on the active staff list.');
      }

      knownUserId.current = session.user.id;
      setUser(toAuthUser(session.user, profile));
    })();

    inflight.current = { id: session.user.id, promise };
    try {
      await promise;
    } finally {
      if (inflight.current?.promise === promise) inflight.current = null;
    }
  }, [clearAuth]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      resumeGuard.current = true;
      window.setTimeout(() => {
        resumeGuard.current = false;
      }, 1500);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  useEffect(() => {
    let active = true;
    const bootstrapping = { current: true };

    if (!api.auth.isConfigured()) {
      setAuthError(friendlyPortalError('Supabase must be configured before staff can sign in.'));
      setIsLoading(false);
      return undefined;
    }

    let eventSession;
    let storedSession;
    let settled = false;

    const settle = async () => {
      if (!active || settled || eventSession === undefined || storedSession === undefined) return;
      settled = true;
      let session = storedSession?.user ? storedSession : eventSession;
      if (!session?.user) {
        await new Promise((resolve) => { window.setTimeout(resolve, 80); });
        session = latestSession.current?.user ? latestSession.current : session;
      }
      try {
        if (session?.user) {
          await resolveSession(session);
          if (active) setAuthError(null);
        } else if (active) {
          clearAuth();
        }
      } catch (error) {
        if (active) {
          setAuthError(friendlyPortalError(error));
          if (!knownUserId.current) clearAuth();
        }
      } finally {
        bootstrapping.current = false;
        if (active) setIsLoading(false);
      }
    };

    const subscription = api.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;
      if (nextSession?.user) latestSession.current = nextSession;

      if (eventSession === undefined) {
        eventSession = nextSession || null;
        window.setTimeout(() => { settle(); }, 0);
      }

      if (event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') return;

      if (nextSession?.user && knownUserId.current === nextSession.user.id) return;

      if (event === 'SIGNED_OUT') {
        if (resumeGuard.current && knownUserId.current) return;
        if (bootstrapping.current) return;
        window.setTimeout(async () => {
          if (!active || resumeGuard.current) return;
          const session = await api.auth.getSession();
          if (!active || session?.user) {
            if (session?.user) latestSession.current = session;
            return;
          }
          clearAuth();
        }, 0);
        return;
      }

      if (bootstrapping.current || !nextSession?.user) return;

      window.setTimeout(async () => {
        if (!active || knownUserId.current === nextSession.user.id) return;
        try {
          await resolveSession(nextSession);
          if (active) setAuthError(null);
        } catch (error) {
          if (active) setAuthError(friendlyPortalError(error));
        }
      }, 0);
    });

    const bootstrap = async () => {
      try {
        storedSession = (await api.auth.getSession()) || null;
      } catch (error) {
        storedSession = latestSession.current || null;
        if (active) setAuthError(friendlyPortalError(error));
      }
      settle();
    };

    bootstrap();
    const eventWait = window.setTimeout(() => {
      if (eventSession === undefined) {
        eventSession = latestSession.current || null;
        settle();
      }
    }, 1500);

    return () => {
      active = false;
      window.clearTimeout(eventWait);
      subscription?.unsubscribe?.();
    };
  }, [clearAuth, resolveSession]);

  const loginWithGoogleOAuth = async () => {
    setAuthError(null);
    if (!api.auth.isConfigured()) {
      throw new Error('Supabase must be configured before staff can sign in.');
    }
    return api.auth.signInWithGoogle();
  };

  const logout = async () => {
    try {
      await api.auth.signOut();
    } finally {
      clearAuth();
    }
  };

  const effectivePermissions = useMemo(() => {
    if (!user) return [];
    return [...new Set([
      ...(DefaultRolePermissions[user.role] || []),
      ...(user.permissions || []),
    ])];
  }, [user]);

  const hasPermission = useCallback(
    (permission) => effectivePermissions.includes(permission),
    [effectivePermissions],
  );

  const value = {
    user,
    isAuthenticated: Boolean(user),
    isLoading,
    authError,
    loginWithGoogleOAuth,
    logout,
    hasPermission,
    rolePermissions: DefaultRolePermissions,
    isManagingPartner: user?.role === UserRoles.MANAGING_PARTNER,
    isSeniorPartner: user?.role === UserRoles.SENIOR_PARTNER,
    isSystemSupport: user?.role === UserRoles.SYSTEM_SUPPORT,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
