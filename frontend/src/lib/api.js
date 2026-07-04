import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to add auth bearer token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('gymhunter_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor to handle session expired
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token and redirect if unauthorized (except on auth pages)
      if (!window.location.pathname.startsWith('/auth')) {
        localStorage.removeItem('gymhunter_token');
        localStorage.removeItem('gymhunter_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
