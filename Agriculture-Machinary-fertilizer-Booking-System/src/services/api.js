import axios from 'axios';

// Use environment variables with fallbacks
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080/api';
const API_TIMEOUT = parseInt(process.env.REACT_APP_API_TIMEOUT) || 10000;
const ENABLE_DEBUG = process.env.REACT_APP_ENABLE_DEBUG === 'true';
const ENABLE_MOCK_DATA = process.env.REACT_APP_ENABLE_MOCK_DATA === 'true';

console.log('Environment Configuration:', {
  apiBaseUrl: API_BASE_URL,
  environment: process.env.REACT_APP_ENVIRONMENT,
  debugMode: ENABLE_DEBUG,
  mockData: ENABLE_MOCK_DATA
});

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: API_TIMEOUT,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Check for both authToken and adminToken
    const token = localStorage.getItem('authToken') || localStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log requests in development
    if (ENABLE_DEBUG) {
      console.log(`🔄 API Request: ${config.method?.toUpperCase()} ${config.url}`, config);
    }
    
    return config;
  },
  (error) => {
    if (ENABLE_DEBUG) {
      console.error('❌ API Request Error:', error);
    }
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    if (ENABLE_DEBUG) {
      console.log(`✅ API Response: ${response.status} ${response.config.url}`, response.data);
    }
    return response;
  },
  (error) => {
    if (ENABLE_DEBUG) {
      console.error('❌ API Response Error:', {
        url: error.config?.url,
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
    }
    
    if (error.response?.status === 401) {
      // Clear both user and admin tokens on unauthorized
      localStorage.removeItem('authToken');
      localStorage.removeItem('adminToken');
      localStorage.removeItem('user');
      localStorage.removeItem('admin');
      
      // Redirect to appropriate login page
      const currentPath = window.location.pathname;
      if (currentPath.startsWith('/admin')) {
        window.location.href = '/admin/login';
      } else {
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

// Export API methods

// Auth API
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  adminLogin: (credentials) => api.post('/auth/admin/login', credentials),
  verifyToken: (token) => api.post('/auth/verify', { token }),
};

// Admin API
export const adminAPI = {
  // Dashboard
  getDashboardStats: () => api.get('/admin/dashboard/stats'),
  
  // Users Management
  getAllUsers: () => api.get('/admin/users'),
  deleteUser: (userId) => api.delete(`/admin/users/${userId}`),
  updateUserRole: (userId, role) => api.put(`/admin/users/${userId}/role`, { role }),
  
  // Bookings Management
  getAllBookings: () => api.get('/admin/bookings'),
  updateBookingStatus: (bookingId, status) => api.put(`/admin/bookings/${bookingId}/status`, { status }),
  
  // Machinery Management
  getAllMachinery: () => api.get('/admin/machinery'),
  createMachinery: (machineryData) => api.post('/admin/machinery', machineryData),
  updateMachinery: (id, machineryData) => api.put(`/admin/machinery/${id}`, machineryData),
  deleteMachinery: (id) => api.delete(`/admin/machinery/${id}`),
  
  // Fertilizer Management
  getAllFertilizerOrders: () => api.get('/admin/fertilizer/orders'),
  updateFertilizerOrderStatus: (orderId, status) => api.put(`/admin/fertilizer/orders/${orderId}/status`, { status }),
  
  // Soil Tests Management
  getAllSoilTests: () => api.get('/admin/soil-tests'),
  updateSoilTestStatus: (testId, status) => api.put(`/admin/soil-tests/${testId}/status`, { status }),
};

// Machinery API
export const machineryAPI = {
  getAll: () => api.get('/machinery'),
  getAvailable: () => api.get('/machinery/available'),
  getById: (id) => api.get(`/machinery/${id}`),
  createBooking: (bookingData) => api.post('/machinery/bookings', bookingData),
  getUserBookings: (userId) => api.get(`/machinery/bookings/user/${userId}`),
  getCategories: () => api.get('/machinery/categories'),
  searchMachinery: (query) => api.get(`/machinery/search?q=${query}`),
};

// Fertilizer API
export const fertilizerAPI = {
  getAll: () => api.get('/fertilizer'),
  getAvailable: () => api.get('/fertilizer/available'),
  getById: (id) => api.get(`/fertilizer/${id}`),
  createOrder: (orderData) => api.post('/fertilizer/orders', orderData),
  getUserOrders: (userId) => api.get(`/fertilizer/orders/user/${userId}`),
  getCategories: () => api.get('/fertilizer/categories'),
  searchFertilizer: (query) => api.get(`/fertilizer/search?q=${query}`),
};

// Soil Test API
export const soilTestAPI = {
  createTest: (testData) => api.post('/soil-tests', testData),
  getUserTests: (userId) => api.get(`/soil-tests/user/${userId}`),
  getById: (id) => api.get(`/soil-tests/${id}`),
  updateStatus: (id, status) => api.put(`/soil-tests/${id}/status?status=${status}`),
  generateRecommendations: (id) => api.post(`/soil-tests/${id}/recommendations`),
  getTestHistory: (userId) => api.get(`/soil-tests/user/${userId}/history`),
};

// User Profile API
export const userAPI = {
  getProfile: (userId) => api.get(`/user/${userId}/profile`),
  updateProfile: (userId, profileData) => api.put(`/user/${userId}/profile`, profileData),
  changePassword: (userId, passwordData) => api.put(`/user/${userId}/password`, passwordData),
  getDashboard: (userId) => api.get(`/user/${userId}/dashboard`),
};

// Public API (no authentication required)
export const publicAPI = {
  getMachinery: () => api.get('/public/machinery'),
  getFertilizer: () => api.get('/public/fertilizer'),
  getTestimonials: () => api.get('/public/testimonials'),
  getStatistics: () => api.get('/public/statistics'),
  contactUs: (contactData) => api.post('/public/contact', contactData),
};

// Utility functions for token management
export const tokenManager = {
  setUserToken: (token) => {
    localStorage.setItem('authToken', token);
    localStorage.removeItem('adminToken'); // Clear admin token when setting user token
  },
  
  setAdminToken: (token) => {
    localStorage.setItem('adminToken', token);
    localStorage.removeItem('authToken'); // Clear user token when setting admin token
  },
  
  getToken: () => {
    return localStorage.getItem('authToken') || localStorage.getItem('adminToken');
  },
  
  clearTokens: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('user');
    localStorage.removeItem('admin');
  },
  
  isAdmin: () => {
    const admin = localStorage.getItem('admin');
    return admin ? JSON.parse(admin).role === 'ADMIN' : false;
  },
  
  isUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user).role === 'USER' : false;
  },
  
  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    const admin = localStorage.getItem('admin');
    return user ? JSON.parse(user) : admin ? JSON.parse(admin) : null;
  }
};

// Export environment variables for use in components
export const env = {
  API_BASE_URL,
  APP_NAME: process.env.REACT_APP_APP_NAME || 'AgriSmart',
  VERSION: process.env.REACT_APP_VERSION || '1.0.0',
  ENVIRONMENT: process.env.REACT_APP_ENVIRONMENT || 'development',
  ENABLE_DEBUG,
  ENABLE_MOCK_DATA
};

// Export the main api instance
export default api;