import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { DashboardSkeleton } from '../../components/ui/Skeleton';
import { AdminDashboard } from './AdminDashboard';

export const AdminHome = () => {
  const { hasPermission, isLoading } = useAuth();
  if (isLoading) return <DashboardSkeleton />;
  if (hasPermission('view_dashboard')) return <AdminDashboard />;
  if (hasPermission('manage_settings')) return <Navigate to="/admin/settings" replace />;
  if (hasPermission('manage_insights')) return <Navigate to="/admin/insights" replace />;
  return <Navigate to="/admin/login" replace />;
};
