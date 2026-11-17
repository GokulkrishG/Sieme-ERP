import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useErpStore } from '../../store/useErpStore';
import { ROLES } from '../../types/roles';
import { ROUTE_PERMISSIONS } from '../../types/permissions';

export const ProtectedRoute = ({ children }) => {
  const currentEmployee = useErpStore((s) => s.currentEmployee);
  const activeRole = useErpStore((s) => s.activeRole);
  const location = useLocation();

  // If unauthenticated, redirect to login page
  if (!currentEmployee || !activeRole) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const currentPath = location.pathname;

  // Domain rule: Operators and Creators see only their own department entry pages and never the Overview
  if ((currentPath === '/' || currentPath === '/overview') && 
      (activeRole === 'ENGINEERING_CREATOR' || activeRole === 'ENGINEERING_MANAGER' || activeRole === 'ENGINEERING_HEAD')) {
    return <Navigate to="/engineering" replace />;
  }

  const routeConfig = ROUTE_PERMISSIONS[currentPath];

  if (routeConfig) {
    const roleConfig = ROLES[activeRole];

    // Super Admin has master pass to every portal
    if (roleConfig?.isSuperAdmin || activeRole === 'SUPER_ADMIN') {
      return children;
    }

    // Role check against authorized access list
    if (!routeConfig.allowedRoles.includes(activeRole)) {
      return <Navigate to="/" replace />;
    }
  }

  return children;
};
