import api from './axios';

/* =========================
   LOGIN
   ========================= */
export const loginUser = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  // backend may return { data: {...} } or direct object
  return response.data?.data ?? response.data;
};

/* =========================
   LOGOUT (OPTIONAL)
   ========================= */
export const logoutUser = async () => {
  const response = await api.post('/auth/logout');
  return response.data;
};

/* =========================
   CHANGE PASSWORD (JWT REQUIRED)
   ========================= */
export const changePasswordUser = async (payload) => {
  const response = await api.post('/auth/change-password-mail', {
    email: payload.email,
    currentPassword: payload.currentPassword,
    newPassword: payload.newPassword,
    confirmPassword: payload.confirmPassword,
  });
  return response.data;
};

