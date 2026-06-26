// src/services/reviewService.js
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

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

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    throw error;
  }
);

export const reviewService = {
  submitReview: async (reviewData) => {
    try {
      const response = await apiClient.post('/reviews', reviewData);
      saveReviewLocally(response.data);
      return response.data;
    } catch (error) {
      console.warn('API error, saving to localStorage:', error);
      const review = {
        id: Date.now().toString(),
        ...reviewData,
      };
      saveReviewLocally(review);
      return review;
    }
  },

  getAllReviews: async () => {
    try {
      const response = await apiClient.get('/reviews');
      return response.data || [];
    } catch (error) {
      console.warn('Fetching from localStorage due to API error');
      return getReviewsLocally();
    }
  },

  getReview: async (id) => {
    try {
      const response = await apiClient.get(`/reviews/${id}`);
      return response.data;
    } catch (error) {
      const reviews = getReviewsLocally();
      return reviews.find(r => r.id === id);
    }
  },

  deleteReview: async (id) => {
    try {
      await apiClient.delete(`/reviews/${id}`);
      deleteReviewLocally(id);
    } catch (error) {
      deleteReviewLocally(id);
      throw error;
    }
  },

  markHelpful: async (id) => {
    try {
      const response = await apiClient.put(`/reviews/${id}/helpful`);
      return response.data;
    } catch (error) {
      console.error('Error marking as helpful:', error);
      throw error;
    }
  },

  getStatistics: async () => {
    try {
      const response = await apiClient.get('/reviews/stats');
      return response.data;
    } catch (error) {
      const reviews = getReviewsLocally();
      return calculateStatsLocally(reviews);
    }
  },

  exportReviews: async () => {
    try {
      const response = await apiClient.get('/reviews/export', {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'reviews.csv');
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (error) {
      exportReviewsLocally();
    }
  },
};

// ==================== LOCAL STORAGE ====================

const STORAGE_KEY = 'reviews_db';

const saveReviewLocally = (review) => {
  const reviews = getReviewsLocally();
  reviews.push(review);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
};

const getReviewsLocally = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return [];
  }
};

const deleteReviewLocally = (id) => {
  const reviews = getReviewsLocally();
  const filtered = reviews.filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
};

const calculateStatsLocally = (reviews) => {
  if (reviews.length === 0) {
    return { total: 0, avgRating: 0, ratingDistribution: {} };
  }
  const total = reviews.length;
  const sumRating = reviews.reduce((acc, r) => acc + (r.rating || 0), 0);
  const avgRating = (sumRating / total).toFixed(1);
  return { total, avgRating };
};

const exportReviewsLocally = () => {
  const reviews = getReviewsLocally();
  const headers = ['ID', 'Reviewer', 'Product', 'Rating', 'Title', 'Date'];
  const csvContent = [
    headers.join(','),
    ...reviews.map(r =>
      [
        r.id,
        `"${r.reviewerName}"`,
        `"${r.productName}"`,
        r.rating,
        `"${r.title}"`,
        r.createdAt,
      ].join(',')
    ),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'reviews.csv');
  document.body.appendChild(link);
  link.click();
  link.parentNode.removeChild(link);
};

export default reviewService;