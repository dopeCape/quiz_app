// src/services/api.js
import axios from 'axios';
import toast from 'react-hot-toast';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds
});

// Response interceptor for consistent error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle network errors
    if (!error.response) {
      toast.error('Network error - please check your connection');
      return Promise.reject(new Error('Network error'));
    }

    // Handle HTTP errors
    const { status, data } = error.response;
    const message = data?.error || data?.message || 'Something went wrong';

    switch (status) {
      case 400:
        toast.error(message);
        break;
      case 401:
        toast.error('Invalid credentials');
        break;
      case 403:
        toast.error('Access denied');
        break;
      case 404:
        toast.error('Resource not found');
        break;
      case 500:
        toast.error('Server error - please try again later');
        break;
      default:
        toast.error(message);
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  // Admin authentication
  adminRegister: async (userData) => {
    const response = await api.post('/api/users/register', userData);
    toast.success('Admin account created successfully');
    return response.data;
  },

  adminLogin: async (credentials) => {
    const response = await api.post('/api/users/login', credentials);
    toast.success('Welcome back!');
    return response.data;
  },

  // Contestant authentication  
  contestantRegister: async (userData) => {
    const response = await api.post('/api/contestants/register', userData);
    toast.success('Account created successfully');
    return response.data;
  },

  contestantLogin: async (credentials) => {
    const response = await api.post('/api/contestants/login', credentials);
    toast.success('Welcome!');
    return response.data;
  },
};

// User API
export const userAPI = {
  // Get contestant by ID
  getContestant: async (id) => {
    const response = await api.get(`/api/contestants/${id}`);
    return response.data;
  },

  // Get available quizzes for contestant
  getContestantQuizzes: async (contestantId) => {
    const response = await api.get(`/api/contestants/${contestantId}/quizzes`);
    return response.data;
  },
};

// Quiz API
export const quizAPI = {
  // Create new quiz (admin only)
  createQuiz: async (quizData) => {
    const response = await api.post('/api/quizzes/create', quizData);
    toast.success('Quiz created successfully');
    return response.data;
  },

  // Get all quizzes with questions
  getAllQuizzes: async () => {
    const response = await api.get('/api/quizzes');
    return response.data;
  },

  // Get specific quiz by ID
  getQuizById: async (id) => {
    const response = await api.get(`/api/quizzes/${id}`);
    return response.data;
  },
};

// Attempt API
export const attemptAPI = {
  // Submit quiz attempt
  submitAttempt: async (quizId, attemptData) => {
    const response = await api.post(`/api/attempts/quiz/${quizId}`, attemptData);
    toast.success('Quiz submitted successfully');
    return response.data;
  },

  // Get all attempts for a contestant
  getContestantAttempts: async (contestantId) => {
    const response = await api.get(`/api/attempts/contestant/${contestantId}`);
    return response.data;
  },

  // Get specific attempt result
  getAttemptResult: async (attemptId, contestantId) => {
    const response = await api.get(`/api/attempts/${attemptId}/result`, {
      params: { contestantId }
    });
    return response.data;
  },
};

// Utility functions for common API patterns
export const apiUtils = {
  // Handle async operations with loading states
  withLoading: async (apiCall, setLoading) => {
    try {
      if (setLoading) setLoading(true);
      const result = await apiCall();
      return result;
    } catch (error) {
      throw error;
    } finally {
      if (setLoading) setLoading(false);
    }
  },

  // Format error messages consistently
  getErrorMessage: (error) => {
    if (error.response?.data?.error) {
      return error.response.data.error;
    }
    if (error.response?.data?.message) {
      return error.response.data.message;
    }
    if (error.message) {
      return error.message;
    }
    return 'An unexpected error occurred';
  },

  // Check if user is authenticated (basic check)
  isAuthenticated: () => {
    return localStorage.getItem('user') !== null;
  },

  // Get current user from localStorage
  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  // Save user to localStorage
  saveUser: (user) => {
    localStorage.setItem('user', JSON.stringify(user));
  },

  // Clear user data (logout)
  clearUser: () => {
    localStorage.removeItem('user');
  },
};

// Export the configured axios instance for custom requests
export default api;
