import axios from 'axios';

// Get API Base URL from Vite environment variables or fallback to local backend port
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://smart-face-1.onrender.com/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Send cookies if used by the backend
  timeout: 15000,
});

// Request Interceptor: Attach JWT Token from localStorage if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Format error responses uniformly
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle session expiration (401 Unauthorized)
    if (error.response && error.response.status === 401) {
      // Optional: Clear expired token
      if (localStorage.getItem('token') && !window.location.pathname.includes('/login')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login?expired=true';
      }
    }

    const message = 
      error.response?.data?.message || 
      error.message || 
      'A network error occurred. Please check your connection.';

    return Promise.reject(new Error(message));
  }
);

export default api;
