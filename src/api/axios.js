import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token to every request
API.interceptors.request.use((config) => {
  if (!config) return config;
  if (!config.headers) config.headers = {};

  const adminToken = localStorage.getItem('adminToken');
  const userToken = localStorage.getItem('token');
  const isAdminRequest = config.url?.startsWith('/admin');

  if (!config.headers.Authorization) {
    const token = isAdminRequest ? adminToken : userToken;
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isAdminRequest = error.config?.url?.startsWith('/admin');
      if (isAdminRequest) {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('admin');
        window.location.href = '/admin/login';
      } else {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default API;
