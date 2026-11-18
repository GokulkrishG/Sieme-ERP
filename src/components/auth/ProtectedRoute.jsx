import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useErpStore } from '../../store/useErpStore';
import { ROUTE_PERMISSIONS, ADMIN_MASTER_ROLES } from '../../types/permissions';

export const ProtectedRoute = ({ children }) => {
  const currentEmployee = useErpStore((s) => s.currentEmployee);
  const activeRole = useErpStore((s) => s.activeRole);
  const location = useLocation();

  // If unauthenticated, redirect to login page
  if (!currentEmployee || !activeRole) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const currentPath = location.pathname;

  // Admin Master Pass: Super Admin, Admin, and CEO have master pass across all routes
  const isAdmin = ADMIN_MASTER_ROLES.includes(activeRole);
  if (isAdmin) {
    return children;
  }

  // Domain rule: Engineering users see only their own portal and are prevented from root overview
  if ((currentPath === '/' || currentPath === '/overview') && activeRole.startsWith('ENGINEERING_')) {
    return <Navigate to="/engineering" replace />;
  }

  // Enforce Route-Level Access Control against direct URL entry
  const routeConfig = ROUTE_PERMISSIONS[currentPath];

  if (routeConfig) {
    // Role check against authorized access list
    if (!routeConfig.allowedRoles.includes(activeRole)) {
      // Prevent unauthorized URL access: redirect to designated landing portal
      if (activeRole.startsWith('ENGINEERING_')) {
        return <Navigate to="/engineering" replace />;
      }
      if (activeRole.startsWith('PURCHASE_')) {
        return <Navigate to="/procurement" replace />;
      }
      if (activeRole.startsWith('STORES_')) {
        return <Navigate to="/inventory" replace />;
      }
      if (activeRole.startsWith('QC_') || activeRole.startsWith('QUALITY_')) {
        return <Navigate to="/quality" replace />;
      }
      if (activeRole.startsWith('PRODUCTION_')) {
        return <Navigate to="/production" replace />;
      }
      if (activeRole.startsWith('JOB_WORK_')) {
        return <Navigate to="/job-work" replace />;
      }
      if (activeRole.startsWith('ASSEMBLY_')) {
        return <Navigate to="/traceability" replace />;
      }
      if (activeRole.startsWith('FINISHED_GOODS_')) {
        return <Navigate to="/procurement" replace />;
      }
      return <Navigate to="/login" replace />;
    }
  }

  return children;
};
