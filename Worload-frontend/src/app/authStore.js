const AUTH_STORAGE_KEY = 'ewm_auth';

let authState = {
  token: null,
  role: null,
  fullName: null,
  email: null,
  isFirstLogin: false,
};

const listeners = new Set();

const canUseStorage = () => typeof window !== 'undefined' && !!window.localStorage;

const notify = () => {
  listeners.forEach((listener) => listener(getAuthState()));
};

const normalizeAuthPayload = (payload = {}) => ({
  token: payload.token || null,
  role: payload.role || null,
  fullName: payload.fullName || null,
  email: payload.email || null,
  isFirstLogin: Boolean(payload.isFirstLogin),
});

const persistAuthState = () => {
  if (!canUseStorage()) return;
  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authState));
};

const loadPersistedAuthState = () => {
  if (!canUseStorage()) return;

  try {
    const stored = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!stored) return;
    authState = normalizeAuthPayload(JSON.parse(stored));
  } catch {
    authState = { token: null, role: null, fullName: null, email: null, isFirstLogin: false };
  }
};

loadPersistedAuthState();

export const getAuthState = () => ({ ...authState });

export const getAccessToken = () => authState.token;

export const getUserRole = () => authState.role;

export const isAuthenticated = () => Boolean(authState.token && authState.role);

export const setAuthData = (payload) => {
  authState = normalizeAuthPayload(payload);
  persistAuthState();
  notify();
  return getAuthState();
};

export const updateFirstLoginFlag = (value) => {
  authState = { ...authState, isFirstLogin: Boolean(value) };
  persistAuthState();
  notify();
  return getAuthState();
};

export const clearAuthData = () => {
  authState = {
    token: null,
    role: null,
    fullName: null,
    email: null,
    isFirstLogin: false,
  };

  if (canUseStorage()) {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  }

  notify();
};

export const subscribeToAuthChanges = (listener) => {
  if (typeof listener !== 'function') {
    return () => {};
  }

  listeners.add(listener);
  return () => listeners.delete(listener);
};
