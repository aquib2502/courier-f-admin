// Sends the admin login token with every call to our API.
// Import this file for its side effect in each client page that calls the API.
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const authHeaders = () => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Admin tokens expire after an hour: send the user back to the login page.
export const handleExpiredSession = () => {
  localStorage.removeItem('token');
  if (window.location.pathname !== '/') window.location.href = '/';
};

axios.interceptors.request.use((config) => {
  // Never send the token to another host
  if (API_URL && config.url?.startsWith(API_URL) && !config.headers.Authorization) {
    Object.assign(config.headers, authHeaders());
  }
  return config;
});

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    if (error.response?.status === 401 && url.startsWith(API_URL) && !url.endsWith('/api/admin/login')) {
      handleExpiredSession();
    }
    return Promise.reject(error);
  }
);
