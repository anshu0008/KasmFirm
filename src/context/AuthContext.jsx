import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';
import { DefaultRolePermissions, UserRoles } from '../types';

const AuthContext = createContext(undefined);

function toAuthUser(sessionUser, profile) {
  return {
    id: sessionUser.id,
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
  const [staffMembers, setStaffMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const clearAuth = useCallback(() => {
    setUser(null);
    setStaffMembers([]);
  }, []);

  const resolveSession = useCallback(async (session) => {
    if (!session?.user) {
      clearAuth();
      return;
    }

    const profile = await api.staff.getCurrentProfile(session.user.id);
    if (!profile || profile.status !== 'Active') {
      await api.auth.signOut();
      clearAuth();
      throw new Error('This Google account does not have an active KASM staff profile.');
    }

    setUser(toAuthUser(session.user, profile));
    const visibleStaff = await api.staff.getAll();
    setStaffMembers(visibleStaff || [profile]);
  }, [clearAuth]);

  useEffect(() => {
    let active = true;
    let subscription;

    const initialize = async () => {
      setIsLoading(true);
      setAuthError(null);
      try {
        if (!api.auth.isConfigured()) {
          throw new Error('Supabase is required for admin access.');
        }
        const session = await api.auth.getSession();
        if (active) await resolveSession(session);

        subscription = api.auth.onAuthStateChange(async (event, nextSession) => {
          if (!active) return;
          try {
            if (event === 'SIGNED_OUT') clearAuth();
            else if (nextSession?.user) await resolveSession(nextSession);
          } catch (error) {
            setAuthError(error.message);
          }
        });
      } catch (error) {
        clearAuth();
        setAuthError(error.message);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    initialize();
    return () => {
      active = false;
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
    await api.auth.signOut();
    clearAuth();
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

  const addStaffMember = async (member) => {
    const created = await api.staff.create(member);
    setStaffMembers(await api.staff.getAll());
    return created;
  };

  const removeStaffMember = async (id) => {
    await api.staff.delete(id);
    setStaffMembers(await api.staff.getAll());
  };

  const unsupportedSecurityMutation = () => {
    throw new Error('Roles and permissions must be updated through the secured staff API.');
  };

  const value = {
    user,
    isAuthenticated: Boolean(user),
    isLoading,
    authError,
    loginWithGoogleOAuth,
    logout,
    hasPermission,
    rolePermissions: DefaultRolePermissions,
    toggleRolePermission: unsupportedSecurityMutation,
    resetRolePermissions: unsupportedSecurityMutation,
    isManagingPartner: user?.role === UserRoles.MANAGING_PARTNER,
    isSeniorPartner: user?.role === UserRoles.SENIOR_PARTNER,
    isAssociateCA: user?.role === UserRoles.STAFF_ASSOCIATE,
    staffMembers,
    allowedEmails: staffMembers.map((member) => member.email),
    updateAllowedEmails: unsupportedSecurityMutation,
    addAllowedEmail: unsupportedSecurityMutation,
    removeAllowedEmail: unsupportedSecurityMutation,
    addStaffMember,
    removeStaffMember,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
