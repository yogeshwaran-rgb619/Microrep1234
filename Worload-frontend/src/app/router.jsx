import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/common/ProtectedRoute';
import PublicRoute from '../components/common/PublicRoute';
import { ROLES } from '../utils/constants';
 
import LoginPage from '../pages/auth/LoginPage';
 
import EmployeeDashboard from '../pages/employee/EmployeeDashboard';
import WorkloadEntryPage from '../pages/employee/WorkloadEntryPage';
import WorkloadHistoryPage from '../pages/employee/WorkloadHistoryPage';
import BurnoutAlertsPage from '../pages/employee/BurnoutAlertsPage';
 
import ManagerDashboard from '../pages/manager/ManagerDashboard';
import TeamAnalyticsPage from '../pages/manager/TeamAnalyticsPage';
import ManagerWorkloadPage from '../pages/manager/ManagerWorkloadPage';
 
import AdminDashboard from '../pages/admin/AdminDashboard';
import UserManagementPage from '../pages/admin/UserManagementPage';
import SystemConfigPage from '../pages/admin/SystemConfigPage';
import SecurityAccessPage from '../pages/admin/SecurityAccessPage';
import LogsMonitoringPage from '../pages/admin/LogsMonitoringPage';
 
const router = createBrowserRouter([
  {
    element: <PublicRoute />,
    children: [
      { path: '/login', element: <LoginPage /> },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={[ROLES.EMPLOYEE]} />,
    children: [
      { path: '/employee/dashboard', element: <EmployeeDashboard /> },
      { path: '/employee/workload/new', element: <WorkloadEntryPage /> },
      { path: '/employee/history', element: <WorkloadHistoryPage /> },
      { path: '/employee/alerts', element: <BurnoutAlertsPage /> },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={[ROLES.MANAGER]} />,
    children: [
      { path: '/manager/dashboard', element: <ManagerDashboard /> },
      { path: '/manager/analytics', element: <TeamAnalyticsPage /> },
      { path: '/manager/workload/new', element: <ManagerWorkloadPage /> },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={[ROLES.ADMIN]} />,
    children: [
      { path: '/admin/dashboard', element: <AdminDashboard /> },
      { path: '/admin/users', element: <UserManagementPage /> },
      { path: '/admin/config', element: <SystemConfigPage /> },
      { path: '/admin/security', element: <SecurityAccessPage /> },
      { path: '/admin/logs', element: <LogsMonitoringPage /> },
    ],
  },
  { path: '/', element: <Navigate to="/login" replace /> },
  { path: '*', element: <Navigate to="/login" replace /> },
]);
 
export default router;