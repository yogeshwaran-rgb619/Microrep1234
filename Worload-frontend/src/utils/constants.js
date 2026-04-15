export const ROLES = Object.freeze({
  EMPLOYEE: 'EMPLOYEE',
  MANAGER: 'MANAGER',
  ADMIN: 'ADMIN',
});
 
export const APP_ROUTES = Object.freeze({
  LOGIN: '/login',
  EMPLOYEE_DASHBOARD: '/employee/dashboard',
  EMPLOYEE_WORKLOAD_NEW: '/employee/workload/new',
  EMPLOYEE_HISTORY: '/employee/history',
  EMPLOYEE_ALERTS: '/employee/alerts',
  MANAGER_DASHBOARD: '/manager/dashboard',
  MANAGER_ANALYTICS: '/manager/analytics',
  MANAGER_WORKLOAD_NEW: '/manager/workload/new',
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_USERS: '/admin/users',
  ADMIN_CONFIG: '/admin/config',
  ADMIN_SECURITY: '/admin/security',
  ADMIN_LOGS: '/admin/logs',
});
 
export const TASK_CATEGORY_OPTIONS = [
  { value: 'DEVELOPMENT', label: 'Development' },
  { value: 'TESTING', label: 'Testing' },
  { value: 'DESIGN', label: 'Design' },
  { value: 'DOCUMENTATION', label: 'Documentation' },
  { value: 'MEETING', label: 'Meeting' },
  { value: 'REVIEW', label: 'Code Review' },
  { value: 'DEVOPS', label: 'DevOps / Infrastructure' },
  { value: 'SUPPORT', label: 'Support' },
  { value: 'TRAINING', label: 'Training' },
  { value: 'OTHER', label: 'Other' },
];
 
export const WORK_INTENSITY_OPTIONS = [
  { value: 'LOW', label: 'Low' },
  { value: 'MODERATE', label: 'Moderate' },
  { value: 'HIGH', label: 'High' },
  { value: 'CRITICAL', label: 'Critical' },
];
 
export const BURNOUT_RISK_LEVELS = Object.freeze({
  LOW: 'LOW',
  MODERATE: 'MODERATE',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL',
});
 
export const BURNOUT_RISK_LABELS = Object.freeze({
  LOW: 'Low Risk',
  MODERATE: 'Moderate Risk',
  HIGH: 'High Risk',
  CRITICAL: 'Critical Risk',
});
 
export const PAGINATION_DEFAULTS = Object.freeze({
  PAGE: 0,
  SIZE: 10,
});