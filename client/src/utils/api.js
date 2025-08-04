import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds timeout
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    
    // Handle authentication errors
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
      return Promise.reject(new Error('Session expired. Please login again.'));
    }
    
    // Handle network errors
    if (!error.response) {
      return Promise.reject(new Error('Network error. Please check your connection.'));
    }
    
    // Handle server errors
    if (error.response?.status >= 500) {
      return Promise.reject(new Error('Server error. Please try again later.'));
    }
    
    // Handle validation errors
    if (error.response?.status === 400) {
      const errorMessage = error.response.data?.error || 'Invalid request';
      return Promise.reject(new Error(errorMessage));
    }
    
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (email, password) => api.post('/auth/register', { email, password }),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }),
};

export const projectAPI = {
  getProjects: (userId) => api.get(`/projects/${userId}`),
  createProject: (projectData) => api.post('/projects', projectData),
  updateProject: (id, data) => api.put(`/projects/${id}`, data),
  deleteProject: (id) => api.delete(`/projects/${id}`),
  getProject: (id) => api.get(`/projects/single/${id}`),
  addCalendarEvent: (projectId, eventData) => api.post(`/projects/${projectId}/calendar-event`, eventData),
};

export const meetingAPI = {
  getMeetings: (projectId) => api.get(`/meetings/${projectId}`),
  getMeeting: (id) => api.get(`/meetings/single/${id}`),
  createMeeting: (data) => api.post('/meetings', data),
  uploadMeeting: (formData) => api.post('/meetings/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  uploadRecording: (formData) => api.post('/meetings/record', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  generateMinutes: (recordingId) => api.post(`/meetings/generate/${recordingId}`),
  updateMeeting: (id, data) => api.put(`/meetings/${id}`, data),
  deleteMeeting: (id) => api.delete(`/meetings/${id}`),
  sendMOM: (id) => api.post(`/meetings/meeting/${id}/send-mom`),
};

export default api;
