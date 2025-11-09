import React, { useState, useEffect } from 'react';
import { ValidationRule, validateField, sanitizeString } from '../../utils/validation';

interface ValidatedInputProps {
  label: string;
  name: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'textarea';
  value: string | number;
  onChange: (value: string | number) => void;
  onValidation?: (isValid: boolean, error: string | null) => void;
  validationRules?: ValidationRule;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  rows?: number; // for textarea
  autoComplete?: string;
  sanitize?: boolean;
}

const ValidatedInput: React.FC<ValidatedInputProps> = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  onValidation,
  validationRules = {},
  placeholder,
  disabled = false,
  required = false,
  className = '',
  rows = 4,
  autoComplete,
  sanitize = true
}) => {
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [isValidating, setIsValidating] = useState(false);

  // Merge required prop with validation rules
  const rules = { ...validationRules, required: required || validationRules.required };

  const validateInput = (inputValue: string | number) => {
    setIsValidating(true);
    
    // Debounce validation for better UX
    setTimeout(() => {
      const result = validateField(inputValue, rules, label);
      setError(result.error);
      setIsValidating(false);
      
      if (onValidation) {
        onValidation(result.isValid, result.error);
      }
    }, 300);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    let newValue: string | number = e.target.value;
    
    // Sanitize input if enabled
    if (sanitize && typeof newValue === 'string') {
      newValue = sanitizeString(newValue);
    }
    
    // Convert to number for number inputs
    if (type === 'number' && newValue !== '') {
      newValue = parseFloat(newValue as string);
      if (isNaN(newValue)) {
        newValue = '';
      }
    }
    
    onChange(newValue);
    
    // Validate on change if field has been touched
    if (touched) {
      validateInput(newValue);
    }
  };

  const handleBlur = () => {
    setTouched(true);
    validateInput(value);
  };

  const handleFocus = () => {
    // Clear error on focus for better UX
    if (error) {
      setError(null);
    }
  };

  // Validate on mount if value is provided
  useEffect(() => {
    if (value && touched) {
      validateInput(value);
    }
  }, [value, touched]);

  const inputClasses = `
    w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors
    ${error && touched 
      ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
      : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
    }
    ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}
    ${className}
  `.trim();

  const labelClasses = `
    block text-sm font-medium mb-1
    ${error && touched ? 'text-red-700' : 'text-gray-700'}
  `.trim();

  return (
    <div className="mb-4">
      <label htmlFor={name} className={labelClasses}>
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      
      <div className="relative">
        {type === 'textarea' ? (
          <textarea
            id={name}
            name={name}
            value={value}
            onChange={handleChange}
            onBlur={handleBlur}
            onFocus={handleFocus}
            placeholder={placeholder}
            disabled={disabled}
            rows={rows}
            className={inputClasses}
            autoComplete={autoComplete}
          />
        ) : (
          <input
            id={name}
            name={name}
            type={type}
            value={value}
            onChange={handleChange}
            onBlur={handleBlur}
            onFocus={handleFocus}
            placeholder={placeholder}
            disabled={disabled}
            className={inputClasses}
            autoComplete={autoComplete}
          />
        )}
        
        {/* Validation indicator */}
        {touched && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            {isValidating ? (
              <svg className="animate-spin h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : error ? (
              <svg className="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            ) : (
              <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            )}
          </div>
        )}
      </div>
      
      {/* Error message */}
      {error && touched && (
        <p className="mt-1 text-sm text-red-600 flex items-center">
          <svg className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
      
      {/* Help text for validation rules */}
      {!error && !touched && (rules.minLength || rules.maxLength || rules.pattern) && (
        <p className="mt-1 text-xs text-gray-500">
          {rules.minLength && `Minimum ${rules.minLength} characters. `}
          {rules.maxLength && `Maximum ${rules.maxLength} characters. `}
          {type === 'password' && 'Must contain uppercase, lowercase, number, and special character.'}
        </p>
      )}
    </div>
  );
};

export default ValidatedInput;