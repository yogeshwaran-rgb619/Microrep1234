import api from './axios';
 
export const fetchBurnoutDistribution = async () => {
  const response = await api.get('/manager/analytics/burnout-distribution');
  return response.data.data;
};
 
export const fetchHeatmapAnalytics = async (params = {}) => {
  const response = await api.get('/manager/analytics/heatmap', { params });
  return response.data.data;
};
 
export const fetchManagerTeam = async () => {
  const response = await api.get('/manager/team');
  return response.data.data;
};
 
export const fetchManagerTeamMemberBurnout = async (employeeId) => {
  const response = await api.get(`/manager/team/${employeeId}/burnout`);
  return response.data.data;
};
 
export const fetchManagerTeamMemberWorkload = async (employeeId, params = {}) => {
  const response = await api.get(`/manager/team/${employeeId}/workload`, { params });
  return response.data.data;
};
 
export const fetchMonthlyAnalytics = async (params = {}) => {
  const response = await api.get('/manager/analytics/monthly', { params });
  return response.data.data;
};
 
export const fetchWeeklyAnalytics = async (params = {}) => {
  const response = await api.get('/manager/analytics/weekly', { params });
  return response.data.data;
};
 
export const fetchTeamAnalytics = async (params = {}) => {
  const response = await api.get('/manager/analytics', { params });
  return response.data.data;
};
 
export const fetchTeamWorkloadHistory = async (params = {}) => {
  const response = await api.get('/manager/workload/history', { params });
  return response.data.data;
};
 
export const fetchTeamBurnoutAlerts = async () => {
  const response = await api.get('/manager/burnout/alerts');
  return response.data.data;
};
 
export const createManagerWorkloadEntry = async (payload) => {
  const response = await api.post('/manager/workload', payload);
  return response.data;
};
 
export const fetchManagerDashboardSummary = async () => {
  const response = await api.get('/manager/dashboard');
  return response.data.data;
};