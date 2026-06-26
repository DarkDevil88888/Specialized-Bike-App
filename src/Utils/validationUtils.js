// Comprehensive Validation Utilities - INPUT VALIDATION & DATA TYPE VALIDATION

// Input Type Validators
export const InputTypeValidators = {
  // String Input Validation
  validateStringInput: (input, minLength = 1, maxLength = 200, allowSpecialChars = false) => {
    if (typeof input !== 'string') return false;
    if (input.trim().length < minLength || input.trim().length > maxLength) return false;
    if (!allowSpecialChars && /[<>{}[\]\\\/]/.test(input)) return false;
    return true;
  },

  // Numeric Input Validation (integers only)
  validateNumericInput: (input, minValue = null, maxValue = null) => {
    const numValue = parseInt(input, 10);
    if (isNaN(numValue)) return false;
    if (minValue !== null && numValue < minValue) return false;
    if (maxValue !== null && numValue > maxValue) return false;
    return true;
  },

  // Decimal/Float Input Validation
  validateDecimalInput: (input, minValue = null, maxValue = null, decimalPlaces = 2) => {
    const numValue = parseFloat(input);
    if (isNaN(numValue)) return false;
    if (minValue !== null && numValue < minValue) return false;
    if (maxValue !== null && numValue > maxValue) return false;
    const places = (input.split('.')[1] || '').length;
    if (places > decimalPlaces) return false;
    return true;
  },

  // Boolean Input Validation
  validateBooleanInput: (input) => {
    return typeof input === 'boolean' || input === 'true' || input === 'false' || input === '1' || input === '0';
  },

  // Date Input Validation (YYYY-MM-DD)
  validateDateInput: (input) => {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(input)) return false;
    const date = new Date(input);
    return date instanceof Date && !isNaN(date);
  },

  // Array Input Validation
  validateArrayInput: (input, itemValidator = null) => {
    if (!Array.isArray(input)) return false;
    if (itemValidator && !input.every(itemValidator)) return false;
    return true;
  },
};

// Comprehensive Validators
export const Validators = {
  // Email validation
  isValidEmail: (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email?.trim() || '');
  },

  // Password validation (at least 8 chars, 1 uppercase, 1 number, 1 special char)
  isValidPassword: (password) => {
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return passwordRegex.test(password || '');
  },

  // Strong password check
  isStrongPassword: (password) => {
    return password?.length >= 8;
  },

  // Phone number validation (10 digits)
  isValidPhone: (phone) => {
    const phoneRegex = /^[0-9]{10}$/;
    return phoneRegex.test(phone?.replace(/\D/g, '') || '');
  },

  // Pincode validation (6 digits)
  isValidPincode: (pincode) => {
    const pincodeRegex = /^[0-9]{6}$/;
    return pincodeRegex.test(pincode?.replace(/\D/g, '') || '');
  },

  // Credit card validation (16 digits using Luhn algorithm)
  isValidCardNumber: (cardNumber) => {
    const digits = cardNumber?.replace(/\D/g, '') || '';
    if (digits.length !== 16) return false;
    
    let sum = 0;
    let isEven = false;
    
    for (let i = digits.length - 1; i >= 0; i--) {
      let digit = parseInt(digits.charAt(i), 10);
      
      if (isEven) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      
      sum += digit;
      isEven = !isEven;
    }
    
    return sum % 10 === 0;
  },

  // CVV validation (3-4 digits)
  isValidCVV: (cvv) => {
    const cvvRegex = /^[0-9]{3,4}$/;
    return cvvRegex.test(cvv?.replace(/\D/g, '') || '');
  },

  // Expiry date validation (MM/YY format)
  isValidExpiryDate: (expiryDate) => {
    if (!expiryDate) return false;
    
    // If it's a date input from HTML, convert to MM/YY format
    if (expiryDate.includes('-')) {
      const [year, month] = expiryDate.split('-');
      const now = new Date();
      const currentYear = now.getFullYear() % 100;
      const currentMonth = now.getMonth() + 1;
      
      const expYear = parseInt(year);
      const expMonth = parseInt(month);
      
      if (expYear < currentYear) return false;
      if (expYear === currentYear && expMonth < currentMonth) return false;
      return true;
    }
    
    const expiryRegex = /^(0[1-9]|1[0-2])\/\d{2}$/;
    return expiryRegex.test(expiryDate);
  },

  // Name validation (2-50 chars, only letters and spaces)
  isValidName: (name) => {
    const nameRegex = /^[a-zA-Z\s]{2,50}$/;
    return nameRegex.test(name?.trim() || '');
  },

  // Address validation (minimum 5 chars)
  isValidAddress: (address) => {
    return address?.trim().length >= 5 && address?.trim().length <= 200;
  },

  // Number only validation
  isNumericOnly: (value) => {
    return /^\d+$/.test(value?.toString().replace(/\D/g, '') || '');
  },

  // Alphanumeric validation
  isAlphanumeric: (value) => {
    const alphanumericRegex = /^[a-zA-Z0-9\s]*$/;
    return alphanumericRegex.test(value || '');
  },

  // Single digit validation (0-9)
  isSingleDigit: (value) => {
    return /^[0-9]$/.test(value?.toString() || '');
  },

  // Rating validation (1-5)
  isValidRating: (rating) => {
    const num = parseInt(rating, 10);
    return !isNaN(num) && num >= 1 && num <= 5;
  },

  // URL validation
  isValidURL: (url) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  },

  // Product ID validation
  isValidProductId: (id) => {
    return /^\d+$/.test(id?.toString() || '');
  },

  // User ID validation
  isValidUserId: (id) => {
    return /^\d+$/.test(id?.toString() || '');
  },
};

// Data Type Validators
export const DataTypeValidators = {
  // Validate String type
  isString: (value) => typeof value === 'string',

  // Validate Number type
  isNumber: (value) => typeof value === 'number' && !isNaN(value),

  // Validate Integer type
  isInteger: (value) => Number.isInteger(value),

  // Validate Boolean type
  isBoolean: (value) => typeof value === 'boolean',

  // Validate Array type
  isArray: (value) => Array.isArray(value),

  // Validate Object type
  isObject: (value) => value !== null && typeof value === 'object' && !Array.isArray(value),

  // Validate Null type
  isNull: (value) => value === null,

  // Validate Undefined type
  isUndefined: (value) => value === undefined,

  // Validate Date type
  isDate: (value) => value instanceof Date,

  // Validate email type (combination of string + valid format)
  isEmailType: (value) => DataTypeValidators.isString(value) && Validators.isValidEmail(value),

  // Validate phone type (combination of string + valid format)
  isPhoneType: (value) => DataTypeValidators.isString(value) && Validators.isValidPhone(value),
};

// Error messages (comprehensive - INPUT VALIDATION ERROR MESSAGES)
export const ErrorMessages = {
  // General Error Messages
  email: 'Please enter a valid email address (e.g., user@example.com)',
  password: 'Password must be at least 8 characters with uppercase letter, number, and special character (@$!%*?&)',
  phone: 'Phone number must be exactly 10 digits',
  pincode: 'Pincode must be exactly 6 digits',
  cardNumber: 'Card number must be 16 valid digits',
  cvv: 'CVV must be 3-4 digits',
  expiryDate: 'Card expiry date is invalid or expired',
  name: 'Name must be 2-50 characters (letters and spaces only)',
  address: 'Address must be 5-200 characters',
  required: 'This field is required',
  minLength: (min) => `Must be at least ${min} characters`,
  maxLength: (max) => `Must not exceed ${max} characters`,
  numericOnly: 'Only numbers are allowed in this field',
  noLetters: 'Letters are not allowed in this field',
  stringExpected: 'This field must be text',
  numberExpected: 'This field must be a number',
  integerExpected: 'This field must be a whole number',
  arrayExpected: 'This field must be a list',
  rating: 'Rating must be between 1 and 5 stars',
  productId: 'Invalid product ID',
  userId: 'Invalid user ID',
  url: 'Please enter a valid URL',
  invalidDataType: 'Invalid data type provided',
  datePastError: 'Date cannot be in the past',
  futureDate: 'Date cannot be in the future',
};

// Input restriction functions (REAL-TIME INPUT VALIDATION)
export const InputRestrictions = {
  // Allow only numbers
  allowNumbersOnly: (e) => {
    const char = String.fromCharCode(e.which);
    if (!/[0-9]/.test(char)) e.preventDefault();
  },

  // Allow only letters and spaces
  allowLettersOnly: (e) => {
    const char = String.fromCharCode(e.which);
    if (!/[a-zA-Z\s]/.test(char)) e.preventDefault();
  },

  // Allow alphanumeric
  allowAlphanumeric: (e) => {
    const char = String.fromCharCode(e.which);
    if (!/[a-zA-Z0-9]/.test(char)) e.preventDefault();
  },

  // Allow email characters
  allowEmailChars: (e) => {
    const char = String.fromCharCode(e.which);
    if (!/[a-zA-Z0-9@._-]/.test(char)) e.preventDefault();
  },

  // Allow decimal numbers (with dot)
  allowDecimalOnly: (e) => {
    const char = String.fromCharCode(e.which);
    if (!/[0-9.]/.test(char)) e.preventDefault();
  },

  // Allow positive integers
  allowPositiveIntegers: (e) => {
    const char = String.fromCharCode(e.which);
    if (!/[0-9]/.test(char)) e.preventDefault();
  },

  // Allow currency input (numbers with comma and dot)
  allowCurrencyOnly: (e) => {
    const char = String.fromCharCode(e.which);
    if (!/[0-9,.]/.test(char)) e.preventDefault();
  },

  // Restrict special characters
  restrictSpecialChars: (e) => {
    const char = String.fromCharCode(e.which);
    if (/[<>{}[\]\\\/]/.test(char)) e.preventDefault();
  },
};

// Sanitization functions (PREVENT XSS AND INJECTION)
export const Sanitize = {
  // Sanitize string input
  sanitizeString: (input) => {
    if (typeof input !== 'string') return '';
    return input
      .trim()
      .replace(/[<>]/g, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+\s*=/gi, '')
      .replace(/script|iframe|object|embed/gi, '');
  },

  // Sanitize HTML input
  sanitizeHTML: (input) => {
    const div = document.createElement('div');
    div.textContent = input;
    return div.innerHTML;
  },

  // Sanitize email input
  sanitizeEmail: (email) => {
    return email.trim().toLowerCase();
  },

  // Sanitize phone (keep only digits)
  sanitizePhone: (phone) => {
    return phone.replace(/\D/g, '').slice(0, 10);
  },

  // Sanitize number input
  sanitizeNumber: (number) => {
    return isNaN(number) ? 0 : parseInt(number, 10);
  },
};

// Combined validation for common scenarios
export const FormValidationHelpers = {
  // Validate all form fields at once
  validateFormFields: (formData, validationRules) => {
    const errors = {};
    
    Object.keys(validationRules).forEach((fieldName) => {
      const value = formData[fieldName];
      const rule = validationRules[fieldName];
      const fieldError = [];

      // Check required
      if (rule.required && (!value || (typeof value === 'string' && !value.trim()))) {
        fieldError.push(ErrorMessages.required);
      }

      // Check type
      if (value && rule.type) {
        const typeValidator = `is${rule.type.charAt(0).toUpperCase() + rule.type.slice(1)}`;
        if (DataTypeValidators[typeValidator] && !DataTypeValidators[typeValidator](value)) {
          fieldError.push(ErrorMessages[`${rule.type}Expected`] || `Invalid ${rule.type}`);
        }
      }

      // Check custom validator
      if (value && rule.validator && typeof rule.validator === 'function') {
        if (!rule.validator(value)) {
          fieldError.push(rule.errorMessage || ErrorMessages.invalidDataType);
        }
      }

      // Check min/max length
      if (value && typeof value === 'string') {
        if (rule.minLength && value.length < rule.minLength) {
          fieldError.push(ErrorMessages.minLength(rule.minLength));
        }
        if (rule.maxLength && value.length > rule.maxLength) {
          fieldError.push(ErrorMessages.maxLength(rule.maxLength));
        }
      }

      if (fieldError.length > 0) {
        errors[fieldName] = fieldError[0];
      }
    });

    return errors;
  },

  // Get field validation rule object
  getFieldRules: (fieldType) => {
    const rules = {
      email: { required: true, validator: Validators.isValidEmail, errorMessage: ErrorMessages.email },
      password: { required: true, validator: Validators.isValidPassword, errorMessage: ErrorMessages.password },
      phone: { required: true, validator: Validators.isValidPhone, errorMessage: ErrorMessages.phone },
      name: { required: true, validator: Validators.isValidName, errorMessage: ErrorMessages.name },
      address: { required: true, validator: Validators.isValidAddress, errorMessage: ErrorMessages.address },
      pincode: { required: true, validator: Validators.isValidPincode, errorMessage: ErrorMessages.pincode },
      rating: { required: true, validator: Validators.isValidRating, errorMessage: ErrorMessages.rating },
    };
    return rules[fieldType] || { required: true };
  },
};
