import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '@mui/material';

export const PermissionGuard = ({ permission, children, fallbackTo = '/admin/insights' }) => {
  const { hasPermission, isLoading, user } = useAuth();

  if (isLoading) {
    return null;
  }

  if (!hasPermission(permission)) {
    return (
      <div className="p-8 max-w-2xl mx-auto text-center space-y-4 bg-white rounded-2xl border border-slate-200 luxury-card-shadow mt-8">
        <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
          <span className="material-symbols-outlined text-2xl">lock</span>
        </div>
        <h2 className="text-xl font-bold text-[#131b2e]">Restricted Module Access</h2>
        <p className="text-xs text-[#565e74] leading-relaxed">
          Your active role (<strong>{user?.role || 'Associate CA'}</strong>) does not have permission to access this portal section (<code>{permission}</code>).
        </p>
        <div className="pt-2">
          <Button
            variant="contained"
            component={Link}
            to={fallbackTo}
            className="bg-[#00288e] text-white text-xs font-bold px-4 py-2"
          >
            Go to Allowed Workspace
          </Button>
        </div>
      </div>
    );
  }

  return children;
};
