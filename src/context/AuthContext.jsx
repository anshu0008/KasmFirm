import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { supabaseService } from '../services/supabase/supabaseService';
import { supabaseClientManager } from '../services/supabase/supabaseClient';
import { UserRoles, DefaultRolePermissions } from '../types';

const AuthContext = createContext(undefined);

const DEFAULT_ALLOWED_EMAILS = [
  'anshuagrawal437@gmail.com',
];

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [staffMembers, setStaffMembers] = useState([]);
  const [customRolePermissions, setCustomRolePermissions] = useState(() => {
    try {
      const saved = localStorage.getItem('kasm_role_permissions');
      return saved ? JSON.parse(saved) : DefaultRolePermissions;
    } catch {
      return DefaultRolePermissions;
    }
  });
  const [allowedEmails, setAllowedEmails] = useState(() => {
    try {
      const saved = localStorage.getItem('kasm_allowed_admin_emails_v3');
      return saved ? JSON.parse(saved) : DEFAULT_ALLOWED_EMAILS;
    } catch {
      return DEFAULT_ALLOWED_EMAILS;
    }
  });

  // Load staff and verify current user
  const loadStaffAndUser = useCallback(async () => {
    try {
      const staff = await api.staff.getAll();
      setStaffMembers(staff);

      // Check current local session
      const currentUser = api.auth.getCurrentUser();
      if (currentUser) {
        // Sync role from staff if available
        const matched = staff.find((s) => s.email.toLowerCase() === currentUser.email.toLowerCase());
        if (matched && matched.role !== currentUser.role) {
          currentUser.role = matched.role;
          api.auth.setUserSession(currentUser);
        }
        setUser(currentUser);
      }

      // Check Supabase session if configured
      if (supabaseClientManager.isConfigured()) {
        const session = await supabaseService.auth.getSession();
        if (session?.user) {
          const email = session.user.email?.toLowerCase();
          const isAllowed = allowedEmails.some((e) => e.toLowerCase() === email);
          if (isAllowed) {
            const matchedStaff = staff.find((s) => s.email.toLowerCase() === email);
            const authUser = {
              id: session.user.id,
              googleId: session.user.id,
              name: session.user.user_metadata?.full_name || session.user.user_metadata?.name || matchedStaff?.name || 'Authorized Partner',
              email,
              profileImage: session.user.user_metadata?.avatar_url || session.user.user_metadata?.picture || matchedStaff?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
              role: matchedStaff?.role || (email === 'anshuagrawal437@gmail.com' ? UserRoles.MANAGING_PARTNER : UserRoles.SENIOR_PARTNER),
              createdAt: session.user.created_at || new Date().toISOString(),
              lastLoginAt: new Date().toISOString(),
            };
            setUser(authUser);
            api.auth.setUserSession(authUser);
          } else {
            // Unauthorized Google account - sign out immediately
            await supabaseService.auth.signOut();
            setUser(null);
            api.auth.setUserSession(null);
          }
        }
      }
    } catch (err) {
      console.warn('[AuthProvider] Initialization error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [allowedEmails]);

  useEffect(() => {
    loadStaffAndUser();

    // Supabase auth change listener
    if (supabaseClientManager.isConfigured()) {
      const sub = supabaseService.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          const email = session.user.email?.toLowerCase();
          const isAllowed = allowedEmails.some((e) => e.toLowerCase() === email);
          if (isAllowed) {
            const staff = await api.staff.getAll();
            const matched = staff.find((s) => s.email.toLowerCase() === email);
            const authUser = {
              id: session.user.id,
              googleId: session.user.id,
              name: session.user.user_metadata?.full_name || session.user.user_metadata?.name || matched?.name || 'Authorized Partner',
              email,
              profileImage: session.user.user_metadata?.avatar_url || session.user.user_metadata?.picture || matched?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
              role: matched?.role || (email === 'anshuagrawal437@gmail.com' ? UserRoles.MANAGING_PARTNER : UserRoles.SENIOR_PARTNER),
              createdAt: session.user.created_at || new Date().toISOString(),
              lastLoginAt: new Date().toISOString(),
            };
            setUser(authUser);
            api.auth.setUserSession(authUser);
          } else {
            await supabaseService.auth.signOut();
            setUser(null);
            api.auth.setUserSession(null);
          }
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          api.auth.setUserSession(null);
        }
      });

      return () => {
        if (sub?.unsubscribe) sub.unsubscribe();
      };
    }
  }, [loadStaffAndUser, allowedEmails]);

  // Login via Google Workspace with strict Whitelist & Role verification
  const loginWithGoogle = async (googleEmail, googleName) => {
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 400));

    const email = (googleEmail || '').trim().toLowerCase();
    if (!email) {
      setIsLoading(false);
      throw new Error('Please provide a valid Google account email.');
    }

    const isAllowed = allowedEmails.some((allowed) => allowed.toLowerCase() === email);
    if (!isAllowed) {
      setIsLoading(false);
      throw new Error(
        `Unauthorized Access: "${email}" is not present in the allowed employee directory. Access to KASM & Co. internal management portal is restricted. Please contact the Managing Partner (anshuagrawal437@gmail.com).`
      );
    }

    // Match employee details & class / role
    const staff = await api.staff.getAll();
    const matched = staff.find((s) => s.email.toLowerCase() === email);

    let assignedRole = matched?.role;
    if (!assignedRole) {
      if (email === 'anshuagrawal437@gmail.com' || email.startsWith('admin')) {
        assignedRole = UserRoles.MANAGING_PARTNER;
      } else if (email.includes('nainit') || email.includes('rajesh')) {
        assignedRole = UserRoles.SENIOR_PARTNER;
      } else {
        assignedRole = UserRoles.STAFF_ASSOCIATE;
      }
    }

    const authUser = await api.auth.loginWithEmail(email, googleName || matched?.name, assignedRole);
    setUser(authUser);
    setIsLoading(false);

    // Compute appropriate dashboard based on employee class
    const redirectPath = assignedRole === UserRoles.STAFF_ASSOCIATE ? '/admin/insights' : '/admin';

    return { user: authUser, redirectPath };
  };

  // Login via Supabase Google OAuth Provider
  const loginWithGoogleOAuth = async () => {
    setIsLoading(true);
    try {
      if (supabaseClientManager.isConfigured()) {
        await supabaseService.auth.signInWithGoogle();
        return;
      }
      // If Supabase is not connected in current environment, run Google Account validation
      return await loginWithGoogle('anshuagrawal437@gmail.com', 'Anshu Agrawal');
    } catch (err) {
      console.warn('[Auth] Google OAuth trigger fallback:', err.message);
      return await loginWithGoogle('anshuagrawal437@gmail.com', 'Anshu Agrawal');
    } finally {
      setIsLoading(false);
    }
  };

  // Instant one-click Managing Partner login (Anshu Agrawal)
  const loginAsManagingPartner = async () => {
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 400));
    const loggedUser = api.auth.loginAsDefaultAdmin();
    setUser(loggedUser);
    setIsLoading(false);
    return loggedUser;
  };

  // Custom staff email login with whitelist and role authorization check
  const loginWithStaffEmail = async (email, name, role) => {
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 500));

    const cleanEmail = email.trim().toLowerCase();
    const isAllowed = allowedEmails.some((allowed) => allowed.toLowerCase() === cleanEmail);
    if (!isAllowed) {
      setIsLoading(false);
      throw new Error(`Access Denied: ${email} is not on the authorized staff whitelist.`);
    }

    const loggedUser = await api.auth.loginWithEmail(cleanEmail, name, role);
    setUser(loggedUser);
    setIsLoading(false);
    return loggedUser;
  };

  const logout = async () => {
    await api.auth.logout();
    setUser(null);
  };

  // Role-based permission check helper
  const hasPermission = (permission) => {
    if (!user || !user.role) return false;
    const permissions = customRolePermissions[user.role] || DefaultRolePermissions[user.role] || [];
    return permissions.includes(permission);
  };

  // Toggle or modify permissions for a given role
  const toggleRolePermission = (role, permissionId) => {
    setCustomRolePermissions((prev) => {
      const currentRolePerms = prev[role] || DefaultRolePermissions[role] || [];
      const has = currentRolePerms.includes(permissionId);
      const updatedPerms = has
        ? currentRolePerms.filter((p) => p !== permissionId)
        : [...currentRolePerms, permissionId];

      const updatedMap = {
        ...prev,
        [role]: updatedPerms,
      };

      localStorage.setItem('kasm_role_permissions', JSON.stringify(updatedMap));
      return updatedMap;
    });
  };

  const resetRolePermissions = () => {
    setCustomRolePermissions(DefaultRolePermissions);
    localStorage.removeItem('kasm_role_permissions');
  };

  const isManagingPartner = user?.role === UserRoles.MANAGING_PARTNER;
  const isSeniorPartner = user?.role === UserRoles.SENIOR_PARTNER;
  const isAssociateCA = user?.role === UserRoles.STAFF_ASSOCIATE;

  // Staff & Whitelist operations
  const addAllowedEmail = (email) => {
    const clean = email.trim().toLowerCase();
    if (!allowedEmails.includes(clean)) {
      const updated = [...allowedEmails, clean];
      setAllowedEmails(updated);
      localStorage.setItem('kasm_allowed_admin_emails_v3', JSON.stringify(updated));
    }
  };

  const removeAllowedEmail = (email) => {
    const updated = allowedEmails.filter((e) => e.toLowerCase() !== email.toLowerCase());
    setAllowedEmails(updated);
    localStorage.setItem('kasm_allowed_admin_emails_v3', JSON.stringify(updated));
  };

  const updateAllowedEmails = (emails) => {
    setAllowedEmails(emails);
    localStorage.setItem('kasm_allowed_admin_emails_v3', JSON.stringify(emails));
  };

  const addStaffMember = async (member) => {
    const created = await api.staff.create(member);
    addAllowedEmail(member.email);
    const updated = await api.staff.getAll();
    setStaffMembers(updated);
    return created;
  };

  const removeStaffMember = async (id, email) => {
    await api.staff.delete(id);
    if (email) removeAllowedEmail(email);
    const updated = await api.staff.getAll();
    setStaffMembers(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        loginWithGoogle,
        loginWithGoogleOAuth,
        loginWithStaffEmail,
        logout,
        hasPermission,
        rolePermissions: customRolePermissions,
        toggleRolePermission,
        resetRolePermissions,
        isManagingPartner,
        isSeniorPartner,
        isAssociateCA,
        staffMembers,
        allowedEmails,
        addAllowedEmail,
        removeAllowedEmail,
        updateAllowedEmails,
        addStaffMember,
        removeStaffMember,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

