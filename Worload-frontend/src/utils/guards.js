import { getUserRole, isAuthenticated } from '../app/authStore';
import { ROLES } from './constants';
 
export const canAccessEmployeeRoutes = () =>
  isAuthenticated() && getUserRole() === ROLES.EMPLOYEE;
 
export const canAccessManagerRoutes = () =>
  isAuthenticated() && getUserRole() === ROLES.MANAGER;
 
export const canAccessAdminRoutes = () =>
  isAuthenticated() && getUserRole() === ROLES.ADMIN;