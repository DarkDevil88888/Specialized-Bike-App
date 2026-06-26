// src/utils/validation.js

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validateReviewForm = (data) => {
  const errors = {};

  // Product name validation
  if (!data.productName || data.productName.trim().length === 0) {
    errors.productName = 'Product/Service name is required';
  } else if (data.productName.trim().length < 2) {
    errors.productName = 'Product name must be at least 2 characters';
  } else if (data.productName.trim().length > 100) {
    errors.productName = 'Product name must not exceed 100 characters';
  }

  // Reviewer name validation
  if (!data.reviewerName || data.reviewerName.trim().length === 0) {
    errors.reviewerName = 'Your name is required';
  } else if (data.reviewerName.trim().length < 2) {
    errors.reviewerName = 'Name must be at least 2 characters';
  } else if (data.reviewerName.trim().length > 50) {
    errors.reviewerName = 'Name must not exceed 50 characters';
  } else if (!/^[a-zA-Z\s]+$/.test(data.reviewerName.trim())) {
    errors.reviewerName = 'Name must contain only letters and spaces';
  }

  // Email validation
  if (!data.email || data.email.trim().length === 0) {
    errors.email = 'Email is required';
  } else if (!validateEmail(data.email)) {
    errors.email = 'Please enter a valid email address';
  }

  // Review title validation
  if (!data.title || data.title.trim().length === 0) {
    errors.title = 'Review title is required';
  } else if (data.title.trim().length < 5) {
    errors.title = 'Title must be at least 5 characters';
  } else if (data.title.trim().length > 200) {
    errors.title = 'Title must not exceed 200 characters';
  }

  // Review content validation
  if (!data.review || data.review.trim().length === 0) {
    errors.review = 'Review content is required';
  } else if (data.review.trim().length < 20) {
    errors.review = 'Review must be at least 20 characters';
  } else if (data.review.trim().length > 1000) {
    errors.review = 'Review must not exceed 1000 characters';
  }

  // Rating validation
  if (!data.rating || data.rating < 1 || data.rating > 5) {
    errors.rating = 'Please select a rating between 1 and 5 stars';
  }

  return errors;
};

export const sanitizeInput = (input) => {
  return input
    .trim()
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '');
};

export const truncateString = (str, maxLength) => {
  return str.length > maxLength ? str.substring(0, maxLength) + '...' : str;
};