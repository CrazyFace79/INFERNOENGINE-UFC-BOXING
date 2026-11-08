import { SecurityConfig } from '@/config/security';

/**
 * @fileoverview Utilities for validating and sanitizing user input.
 */

/**
 * Validates a string against a regex and length limit.
 * @param {string} str - The string to validate.
 * @param {number} [maxLength=SecurityConfig.INPUT_VALIDATION.MAX_STRING_LENGTH] - Max allowed length.
 * @returns {boolean} True if the string is valid.
 */
export const validateString = (str, maxLength = SecurityConfig.INPUT_VALIDATION.MAX_STRING_LENGTH) => {
  if (typeof str !== 'string' || str.length > maxLength) {
    return false;
  }
  return SecurityConfig.INPUT_VALIDATION.STRING_REGEX.test(str);
};

/**
 * Strips potentially harmful characters from a string.
 * This is a basic sanitizer. For robust XSS protection, use a library like DOMPurify.
 * @param {string} str - The string to sanitize.
 * @returns {string} The sanitized string.
 */
export const sanitizeInput = (str) => {
  if (typeof str !== 'string') return '';
  // Remove characters that are not letters, numbers, or basic punctuation.
  return str.replace(/[^a-zA-Z0-9\s.,'!?()-]/g, '');
};

/**
 * Validates that a value is a number within a given range.
 * @param {any} num - The value to check.
 * @param {number} [min=-Infinity] - The minimum allowed value.
 * @param {number} [max=Infinity] - The maximum allowed value.
 * @returns {boolean} True if the number is valid.
 */
export const validateNumber = (num, min = -Infinity, max = Infinity) => {
  const n = Number(num);
  return !isNaN(n) && n >= min && n <= max;
};