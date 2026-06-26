// src/services/feedbackService.js
import axios from 'axios';

// Configure API base URL (Update this with your backend URL)
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Interceptor for adding auth token if available
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor for handling responses
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    throw error;
  }
);

export const feedbackService = {
  // Submit new feedback
  submitFeedback: async (formData) => {
    try {
      const response = await apiClient.post('/feedbacks', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      // Also save to localStorage as fallback
      const feedback = response.data;
      saveFeedbackLocally(feedback);
      
      return feedback;
    } catch (error) {
      // Fallback to localStorage if API fails
      console.warn('API error, saving to localStorage:', error);
      const feedback = {
        id: Date.now().toString(),
        name: formData.get('name'),
        email: formData.get('email'),
        subject: formData.get('subject'),
        message: formData.get('message'),
        rating: parseInt(formData.get('rating')),
        file: formData.get('file')?.name || null,
        createdAt: new Date().toISOString(),
      };
      saveFeedbackLocally(feedback);
      return feedback;
    }
  },

  // Get all feedbacks
  getAllFeedbacks: async () => {
    try {
      const response = await apiClient.get('/feedbacks');
      return response.data || [];
    } catch (error) {
      console.warn('Fetching from localStorage due to API error');
      return getFeedbacksLocally();
    }
  },

  // Get single feedback
  getFeedback: async (id) => {
    try {
      const response = await apiClient.get(`/feedbacks/${id}`);
      return response.data;
    } catch (error) {
      // Try to get from localStorage
      const feedbacks = getFeedbacksLocally();
      return feedbacks.find(fb => fb.id === id);
    }
  },

  // Update feedback
  updateFeedback: async (id, updatedData) => {
    try {
      const response = await apiClient.put(`/feedbacks/${id}`, updatedData);
      updateFeedbackLocally(id, updatedData);
      return response.data;
    } catch (error) {
      updateFeedbackLocally(id, updatedData);
      throw error;
    }
  },

  // Delete feedback
  deleteFeedback: async (id) => {
    try {
      await apiClient.delete(`/feedbacks/${id}`);
      deleteFeedbackLocally(id);
    } catch (error) {
      deleteFeedbackLocally(id);
      throw error;
    }
  },

  // Get feedback statistics
  getStatistics: async () => {
    try {
      const response = await apiClient.get('/feedbacks/stats');
      return response.data;
    } catch (error) {
      const feedbacks = getFeedbacksLocally();
      return calculateStatsLocally(feedbacks);
    }
  },

  // Export feedbacks as CSV
  exportFeedbacks: async () => {
    try {
      const response = await apiClient.get('/feedbacks/export', {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'feedbacks.csv');
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (error) {
      exportFeedbacksLocally();
    }
  },
};

// ==================== LOCAL STORAGE FUNCTIONS ====================

const STORAGE_KEY = 'feedbacks_db';

const saveFeedbackLocally = (feedback) => {
  const feedbacks = getFeedbacksLocally();
  feedbacks.push(feedback);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(feedbacks));
};

const getFeedbacksLocally = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return [];
  }
};

const updateFeedbackLocally = (id, updatedData) => {
  const feedbacks = getFeedbacksLocally();
  const index = feedbacks.findIndex(fb => fb.id === id);
  if (index !== -1) {
    feedbacks[index] = { ...feedbacks[index], ...updatedData };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(feedbacks));
  }
};

const deleteFeedbackLocally = (id) => {
  const feedbacks = getFeedbacksLocally();
  const filtered = feedbacks.filter(fb => fb.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
};

const calculateStatsLocally = (feedbacks) => {
  if (feedbacks.length === 0) {
    return { total: 0, avgRating: 0, highestRating: 0 };
  }

  const total = feedbacks.length;
  const sumRating = feedbacks.reduce((acc, fb) => acc + (fb.rating || 0), 0);
  const avgRating = (sumRating / total).toFixed(1);
  const highestRating = Math.max(...feedbacks.map(fb => fb.rating || 0));

  return { total, avgRating, highestRating };
};

const exportFeedbacksLocally = () => {
  const feedbacks = getFeedbacksLocally();
  
  // Create CSV content
  const headers = ['ID', 'Name', 'Email', 'Subject', 'Message', 'Rating', 'Date'];
  const csvContent = [
    headers.join(','),
    ...feedbacks.map(fb =>
      [
        fb.id,
        `"${fb.name}"`,
        fb.email,
        `"${fb.subject}"`,
        `"${fb.message.substring(0, 50)}"`,
        fb.rating,
        fb.createdAt,
      ].join(',')
    ),
  ].join('\n');

  // Download CSV
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'feedbacks.csv');
  document.body.appendChild(link);
  link.click();
  link.parentNode.removeChild(link);
};

export default feedbackService;