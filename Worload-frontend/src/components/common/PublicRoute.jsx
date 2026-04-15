import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { getUserRole, isAuthenticated } from '../../app/authStore';
import { getHomeRouteByRole } from '../../app/roleRoutes';

const PublicRoute = () => {
  if (!isAuthenticated()) {
    return <Outlet />;
  }

  const role = getUserRole();
  return <Navigate to={getHomeRouteByRole(role)} replace />;
};

export default PublicRoute;
