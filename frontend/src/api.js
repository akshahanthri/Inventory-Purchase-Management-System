import axios from 'axios';

// Create central Axios instance pointing to our Node/Express backend API port
const api = axios.create({
  baseURL: 'http://localhost:5001/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor: Attach JWT authorization token automatically if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor: Standardize error management and session expirations
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // If backend returns 403 (Token expired/invalid) or 401 (Unauthorized)
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      // Avoid redirecting on active login attempts
      if (!error.config.url.includes('/auth/login')) {
        console.warn('Session expired or unauthorized. Clearing local credentials...');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // Force refresh to login page
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
