// Validation utility functions for client-side validation

export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  min?: number;
  max?: number;
  email?: boolean;
  url?: boolean;
  custom?: (value: any) => string | null;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export interface FieldValidationResult {
  isValid: boolean;
  error: string | null;
}

/**
 * Validate a single field value against rules
 */
export const validateField = (value: any, rules: ValidationRule, fieldName: string = 'Field'): FieldValidationResult => {
  const errors: string[] = [];

  // Required validation
  if (rules.required && (value === null || value === undefined || value === '')) {
    errors.push(`${fieldName} is required`);
    return { isValid: false, error: errors[0] };
  }

  // Skip other validations if field is empty and not required
  if (!rules.required && (value === null || value === undefined || value === '')) {
    return { isValid: true, error: null };
  }

  const stringValue = String(value);

  // Length validations
  if (rules.minLength && stringValue.length < rules.minLength) {
    errors.push(`${fieldName} must be at least ${rules.minLength} characters long`);
  }

  if (rules.maxLength && stringValue.length > rules.maxLength) {
    errors.push(`${fieldName} cannot exceed ${rules.maxLength} characters`);
  }

  // Numeric validations
  if (typeof value === 'number') {
    if (rules.min !== undefined && value < rules.min) {
      errors.push(`${fieldName} must be at least ${rules.min}`);
    }

    if (rules.max !== undefined && value > rules.max) {
      errors.push(`${fieldName} cannot exceed ${rules.max}`);
    }
  }

  // Pattern validation
  if (rules.pattern && !rules.pattern.test(stringValue)) {
    errors.push(`${fieldName} format is invalid`);
  }

  // Email validation
  if (rules.email) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(stringValue)) {
      errors.push(`${fieldName} must be a valid email address`);
    }
  }

  // URL validation
  if (rules.url) {
    try {
      new URL(stringValue);
    } catch {
      errors.push(`${fieldName} must be a valid URL`);
    }
  }

  // Custom validation
  if (rules.custom) {
    const customError = rules.custom(value);
    if (customError) {
      errors.push(customError);
    }
  }

  return {
    isValid: errors.length === 0,
    error: errors.length > 0 ? errors[0] : null
  };
};

/**
 * Validate an entire form object
 */
export const validateForm = (
  formData: Record<string, any>,
  validationRules: Record<string, ValidationRule>
): ValidationResult => {
  const errors: string[] = [];

  Object.keys(validationRules).forEach(fieldName => {
    const fieldValue = formData[fieldName];
    const fieldRules = validationRules[fieldName];
    const fieldResult = validateField(fieldValue, fieldRules, fieldName);

    if (!fieldResult.isValid && fieldResult.error) {
      errors.push(fieldResult.error);
    }
  });

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Sanitize string input to prevent XSS
 */
export const sanitizeString = (input: string): string => {
  if (!input) return '';
  
  return input
    .replace(/[<>]/g, '') // Remove angle brackets
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+\s*=/gi, '') // Remove event handlers
    .trim();
};

/**
 * Sanitize HTML content while preserving safe tags
 */
export const sanitizeHtml = (input: string): string => {
  if (!input) return '';
  
  // Create a temporary div to parse HTML
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = input;
  
  // Remove dangerous elements and attributes
  const dangerousElements = ['script', 'iframe', 'object', 'embed', 'form'];
  const dangerousAttributes = ['onclick', 'onload', 'onerror', 'onmouseover', 'onfocus'];
  
  dangerousElements.forEach(tagName => {
    const elements = tempDiv.querySelectorAll(tagName);
    elements.forEach(el => el.remove());
  });
  
  // Remove dangerous attributes from all elements
  const allElements = tempDiv.querySelectorAll('*');
  allElements.forEach(el => {
    dangerousAttributes.forEach(attr => {
      if (el.hasAttribute(attr)) {
        el.removeAttribute(attr);
      }
    });
    
    // Remove javascript: from href and src attributes
    ['href', 'src'].forEach(attr => {
      const value = el.getAttribute(attr);
      if (value && value.toLowerCase().includes('javascript:')) {
        el.removeAttribute(attr);
      }
    });
  });
  
  return tempDiv.innerHTML;
};

/**
 * Validate file upload
 */
export const validateFile = (
  file: File,
  options: {
    maxSize?: number; // in bytes
    allowedTypes?: string[];
    maxFiles?: number;
  } = {}
): FieldValidationResult => {
  const { maxSize = 10 * 1024 * 1024, allowedTypes = [], maxFiles = 1 } = options;

  // Size validation
  if (file.size > maxSize) {
    const maxSizeMB = Math.round(maxSize / (1024 * 1024));
    return {
      isValid: false,
      error: `File size cannot exceed ${maxSizeMB}MB`
    };
  }

  // Type validation
  if (allowedTypes.length > 0) {
    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    const mimeType = file.type.toLowerCase();
    
    const isValidType = allowedTypes.some(type => 
      type.toLowerCase() === fileExtension || 
      type.toLowerCase() === mimeType ||
      mimeType.includes(type.toLowerCase())
    );

    if (!isValidType) {
      return {
        isValid: false,
        error: `File type not allowed. Allowed types: ${allowedTypes.join(', ')}`
      };
    }
  }

  return { isValid: true, error: null };
};

/**
 * Common validation rules
 */
export const commonValidationRules = {
  email: {
    required: true,
    email: true,
    maxLength: 255
  },
  password: {
    required: true,
    minLength: 8,
    maxLength: 255,
    pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/
  },
  title: {
    required: true,
    minLength: 3,
    maxLength: 255,
    pattern: /^[a-zA-Z0-9\s\-_.,!?()]+$/
  },
  content: {
    required: true,
    minLength: 10,
    maxLength: 50000
  },
  name: {
    required: true,
    minLength: 2,
    maxLength: 100,
    pattern: /^[a-zA-Z\s\-']+$/
  },
  phone: {
    pattern: /^[\+]?[1-9][\d]{0,15}$/
  },
  url: {
    url: true
  },
  slug: {
    pattern: /^[a-z0-9\-]+$/,
    minLength: 3,
    maxLength: 255
  }
};

/**
 * Real-time validation hook for React components
 */
export const useFieldValidation = (initialValue: any = '', rules: ValidationRule, fieldName: string = 'Field') => {
  const [value, setValue] = React.useState(initialValue);
  const [error, setError] = React.useState<string | null>(null);
  const [touched, setTouched] = React.useState(false);

  const validate = React.useCallback((val: any) => {
    const result = validateField(val, rules, fieldName);
    setError(result.error);
    return result.isValid;
  }, [rules, fieldName]);

  const handleChange = (newValue: any) => {
    setValue(newValue);
    if (touched) {
      validate(newValue);
    }
  };

  const handleBlur = () => {
    setTouched(true);
    validate(value);
  };

  const reset = () => {
    setValue(initialValue);
    setError(null);
    setTouched(false);
  };

  return {
    value,
    error,
    touched,
    isValid: !error,
    setValue: handleChange,
    onBlur: handleBlur,
    validate: () => validate(value),
    reset
  };
};

// Import React for the hook
import React from 'react';