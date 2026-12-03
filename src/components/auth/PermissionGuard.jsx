import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { KasmBox, KasmButton, KasmIcon, KasmStack, KasmTypography } from '../common/package';

export const PermissionGuard = ({ permission, anyOf, children, fallbackTo = '/admin/insights' }) => {
  const { hasPermission, isLoading, user } = useAuth();
  const allowed = anyOf?.length
    ? anyOf.some((item) => hasPermission(item))
    : hasPermission(permission);

  if (isLoading) {
    return null;
  }

  if (!allowed) {
    return (
      <KasmStack spacing={2} sx={{ p: 4, maxWidth: 640, mx: 'auto', mt: 4, textAlign: 'center', border: 1, borderColor: 'divider', borderRadius: 2, bgcolor: 'background.paper' }}>
        <KasmBox sx={{ width: 48, height: 48, borderRadius: '50%', bgcolor: 'error.light', color: 'error.dark', display: 'grid', placeItems: 'center', mx: 'auto' }}>
          <KasmIcon name="lock" size={24} />
        </KasmBox>
        <KasmTypography variant="h3" component="h2">Restricted Module Access</KasmTypography>
        <KasmTypography variant="caption" color="text.secondary">
          Your active role ({user?.role || 'Associate CA'}) does not have permission to access this portal section.
        </KasmTypography>
        <KasmBox>
          <KasmButton variant="contained" component={Link} to={fallbackTo}>
            Go to Allowed Workspace
          </KasmButton>
        </KasmBox>
      </KasmStack>
    );
  }

  return children;
};
