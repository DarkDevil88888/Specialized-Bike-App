// src/utils/validation.js

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validateForm = (data) => {
  const errors = {};

  // Name validation
  if (!data.name || data.name.trim().length === 0) {
    errors.name = 'Name is required';
  } else if (data.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters';
  } else if (data.name.trim().length > 50) {
    errors.name = 'Name must not exceed 50 characters';
  } else if (!/^[a-zA-Z\s]+$/.test(data.name.trim())) {
    errors.name = 'Name must contain only letters and spaces';
  }

  // Email validation
  if (!data.email || data.email.trim().length === 0) {
    errors.email = 'Email is required';
  } else if (!validateEmail(data.email)) {
    errors.email = 'Please enter a valid email address';
  }

  // Subject validation
  if (!data.subject || data.subject.trim().length === 0) {
    errors.subject = 'Subject is required';
  } else if (data.subject.trim().length < 5) {
    errors.subject = 'Subject must be at least 5 characters';
  } else if (data.subject.trim().length > 100) {
    errors.subject = 'Subject must not exceed 100 characters';
  }

  // Message validation
  if (!data.message || data.message.trim().length === 0) {
    errors.message = 'Feedback message is required';
  } else if (data.message.trim().length < 10) {
    errors.message = 'Feedback must be at least 10 characters';
  } else if (data.message.trim().length > 500) {
    errors.message = 'Feedback must not exceed 500 characters';
  }

  // Rating validation
  if (!data.rating || data.rating < 1 || data.rating > 5) {
    errors.rating = 'Please select a rating';
  }

  return errors;
};

export const validateEmail_Standalone = (email) => {
  return validateEmail(email);
};

export const sanitizeInput = (input) => {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove angle brackets
    .replace(/javascript:/gi, '') // Remove javascript protocol
    .replace(/on\w+\s*=/gi, ''); // Remove event handlers
};

export const truncateString = (str, maxLength) => {
  return str.length > maxLength ? str.substring(0, maxLength) + '...' : str;
};