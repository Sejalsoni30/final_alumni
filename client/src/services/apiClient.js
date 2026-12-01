import axios from 'axios';
import { auth } from '../config/firebase';

/**
 * Normalize API base URL so both https://host and https://host/api work cleanly.
 */
export const resolveApiBaseUrl = () => {
  const configured = (process.env.REACT_APP_API_URL || '').trim().replace(/\/+$/, '');
  if (configured) {
    return configured.endsWith('/api') ? configured : `${configured}/api`;
  }
  return process.env.NODE_ENV === 'development' ? 'http://localhost:5000/api' : '/api';
};

const api = axios.create({
  baseURL: resolveApiBaseUrl(),
});

/**
 * Resolve relative backend asset paths (e.g. /api/uploads/...) against the configured API origin.
 */
export const resolveAssetUrl = (assetPath) => {
  if (!assetPath) return null;
  if (/^https?:\/\//i.test(assetPath) || assetPath.startsWith('blob:')) {
    return assetPath;
  }
  const baseUrl = api.defaults.baseURL || '';
  if (/^https?:\/\//i.test(baseUrl)) {
    const apiOrigin = baseUrl.replace(/\/api\/?$/, '');
    return `${apiOrigin}${assetPath.startsWith('/') ? '' : '/'}${assetPath}`;
  }
  return assetPath;
};

// Attach fresh Firebase ID token to every API request
api.interceptors.request.use(
  async (config) => {
    let token = localStorage.getItem('token');
    if (auth?.currentUser) {
      try {
        token = await auth.currentUser.getIdToken();
        localStorage.setItem('token', token);
      } catch {
        // Fall back to stored token if refresh fails
      }
    }
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired/invalid tokens
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export { api };
export default api;
