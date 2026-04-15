import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { getUserRole, isAuthenticated } from '../../app/authStore';

const ProtectedRoute = ({ allowedRoles = [] }) => {
  const location = useLocation();
  const authenticated = isAuthenticated();
  const role = getUserRole();

  if (!authenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
