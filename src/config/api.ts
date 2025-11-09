import axios from 'axios';

// API base URL - can be configured via environment variables
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

// Create axios instance with default configuration
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling and data extraction
apiClient.interceptors.response.use(
  (response) => {
    // Extract data from standardized API response format
    if (response.data && typeof response.data === 'object') {
      if (response.data.success && response.data.data !== undefined) {
        // For successful responses, return the nested data
        return {
          ...response,
          data: response.data.data,
          success: response.data.success,
          message: response.data.message
        };
      } else if (response.data.success === false) {
        // For failed responses, throw an error with the message
        throw new Error(response.data.message || 'Request failed');
      }
    }
    // Return original response if it doesn't match our format
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;