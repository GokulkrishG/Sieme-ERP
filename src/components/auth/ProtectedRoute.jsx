import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useErpStore } from '../../store/useErpStore';
import { ROUTE_PERMISSIONS, ADMIN_MASTER_ROLES } from '../../types/permissions';
import { getRoleDefaultRoute } from './RoleRedirect';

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

  // Domain rule: Operators and Department Staff see only their own portal and are prevented from root overview
  if (currentPath === '/' || currentPath === '/overview') {
    const defaultRoute = getRoleDefaultRoute(activeRole);
    if (defaultRoute && defaultRoute !== '/overview' && defaultRoute !== '/') {
      return <Navigate to={defaultRoute} replace />;
    }
  }

  // Enforce Route-Level Access Control against direct URL entry
  const routeConfig = ROUTE_PERMISSIONS[currentPath];

  if (routeConfig) {
    // Role check against authorized access list
    if (!routeConfig.allowedRoles.includes(activeRole)) {
      const fallbackRoute = getRoleDefaultRoute(activeRole);
      return <Navigate to={fallbackRoute || '/login'} replace />;
    }
  }

  return children;
};
