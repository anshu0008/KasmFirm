import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(undefined);

const DEFAULT_ALLOWED_EMAILS = [
  'anshuagrawal437@gmail.com',
  'nainit.savla@kasmco.in',
  'rajesh.k@kasmco.in',
  'megha.d@kasmco.in',
  'admin@kasmco.in',
];

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [allowedEmails, setAllowedEmails] = useState(() => {
    try {
      const saved = localStorage.getItem('kasm_allowed_admin_emails');
      return saved ? JSON.parse(saved) : DEFAULT_ALLOWED_EMAILS;
    } catch {
      return DEFAULT_ALLOWED_EMAILS;
    }
  });

  useEffect(() => {
    const currentUser = api.auth.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
    setIsLoading(false);
  }, []);

  const loginWithGoogle = async (customEmail, customName) => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 600)); // simulate OAuth popup handshake
    
    let loggedUser;
    if (customEmail) {
      loggedUser = api.auth.loginWithEmail(customEmail, customName || 'Partner Associate');
    } else {
      loggedUser = api.auth.loginAsDefaultAdmin();
    }
    
    setUser(loggedUser);
    setIsLoading(false);
    return loggedUser;
  };

  const logout = () => {
    api.auth.logout();
    setUser(null);
  };

  const addAllowedEmail = (email) => {
    const updated = [...allowedEmails, email.trim().toLowerCase()];
    setAllowedEmails(updated);
    localStorage.setItem('kasm_allowed_admin_emails', JSON.stringify(updated));
  };

  const removeAllowedEmail = (email) => {
    const updated = allowedEmails.filter(e => e.toLowerCase() !== email.toLowerCase());
    setAllowedEmails(updated);
    localStorage.setItem('kasm_allowed_admin_emails', JSON.stringify(updated));
  };

  const updateAllowedEmails = (emails) => {
    setAllowedEmails(emails);
    localStorage.setItem('kasm_allowed_admin_emails', JSON.stringify(emails));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        loginWithGoogle,
        logout,
        allowedEmails,
        addAllowedEmail,
        removeAllowedEmail,
        updateAllowedEmails,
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
