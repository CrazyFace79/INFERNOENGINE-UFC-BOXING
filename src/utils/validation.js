/**
 * Validates if a value is a non-empty string.
 * @param {string} value The value to validate.
 * @returns {boolean} True if valid, false otherwise.
 */
export const isNonEmptyString = (value) => {
  return typeof value === 'string' && value.trim() !== '';
};

/**
 * Validates if a value is a valid email address.
 * @param {string} email The email to validate.
 * @returns {boolean} True if valid, false otherwise.
 */
export const isValidEmail = (email) => {
  if (typeof email !== 'string') return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validates if a value is a number within a given range.
 * @param {number} num The number to validate.
 * @param {number} min The minimum allowed value (inclusive).
 * @param {number} max The maximum allowed value (inclusive).
 * @returns {boolean} True if valid, false otherwise.
 */
export const isNumberInRange = (num, min, max) => {
  return typeof num === 'number' && num >= min && num <= max;
};