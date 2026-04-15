import api from './axios';
 
export const fetchEmployeeDashboardSummary = async () => {
  const response = await api.get('/employee/dashboard');
  return response.data.data;
};
 
export const fetchEmployeeBurnout = async () => {
  const response = await api.get('/employee/burnout');
  return response.data.data;
};
 
export const fetchEmployeeProfile = async () => {
  const response = await api.get('/employee/profile');
  return response.data.data;
};
 
export const fetchEmployeeWorkloadHistory = async (params = {}) => {
  const response = await api.get('/employee/workload/history', { params });
  return response.data.data;
};
 
export const createEmployeeWorkloadEntry = async (payload) => {
  const response = await api.post('/employee/workload', payload);
  return response.data;
};