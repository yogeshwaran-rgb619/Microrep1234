import api from './axios';
 
// ─── Admin Dashboard ─────────────────────────────────────────────────────────
 
export const fetchUsers = async (params = {}) => {
  const response = await api.get('/admin/users', { params });
  return response.data.data;
};
 
// ✅ Fixed: /admin/health → /admin/system/health
export const fetchSystemHealth = async () => {
  const response = await api.get('/admin/system/health');
  return response.data.data;
};
 
export const fetchAllBurnoutResults = async (params = {}) => {
  const response = await api.get('/admin/burnout/all', { params });
  return response.data.data;
};
 
// ─── User Management ─────────────────────────────────────────────────────────
 
export const fetchAllUsers = async (params = {}) => {
  const response = await api.get('/admin/users', { params });
  return response.data.data;
};
 
export const createUser = async (payload) => {
  const response = await api.post('/admin/users', payload);
  return response.data;
};
 
export const updateUser = async (userId, payload) => {
  const response = await api.put(`/admin/users/${userId}`, payload);
  return response.data;
};
 
// ✅ Fixed: PATCH → PUT  (backend: @PutMapping("/users/{id}/status"))
export const updateUserStatus = async (userId, active) => {
  const response = await api.put(`/admin/users/${userId}/status`, null, {
    params: { active },
  });
  return response.data;
};
 
// ✅ Fixed: PATCH → PUT + body → @RequestParam  (backend: @PutMapping("/users/{id}/assign-manager"))
export const assignManagerToUser = async (userId, managerId) => {
  const response = await api.put(`/admin/users/${userId}/assign-manager`, null, {
    params: { managerId },
  });
  return response.data;
};
 
// ✅ Fixed: POST → PUT  (backend: @PutMapping("/users/{id}/reset-password"))
export const resetUserPassword = async (userId) => {
  const response = await api.put(`/admin/users/${userId}/reset-password`);
  return response.data;
};
 
// ─── System Config ───────────────────────────────────────────────────────────
 
export const fetchSystemConfig = async () => {
  const response = await api.get('/admin/config');
  return response.data.data;
};
 
export const fetchSystemConfigs = async () => {
  const response = await api.get('/admin/config');
  return response.data.data;
};
 
export const updateSystemConfig = async (configKey, payload) => {
  const response = await api.put(`/admin/config/${configKey}`, payload);
  return response.data;
};
 
// ─── Logs Monitoring ─────────────────────────────────────────────────────────
 
// ✅ Fixed: /admin/logs/login → /admin/logs  (backend: @GetMapping("/logs"))
export const fetchLoginLogs = async (params = {}) => {
  const response = await api.get('/admin/logs', { params });
  return response.data.data;
};
 
// ─── Security & Access ───────────────────────────────────────────────────────
 
// ✅ These endpoints do NOT exist in your backend yet.
// Kept as stubs so SecurityAccessPage doesn't crash on import.
// Remove or implement them in the backend when ready.
export const fetchSecurityEvents = async () => Promise.resolve([]);
export const fetchSecuritySummary = async () => Promise.resolve(null);
export const revokeUserSession = async () => Promise.resolve(null);