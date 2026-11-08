/**
 * @fileoverview Centralized security configurations.
 */

export const SecurityConfig = {
  // Input validation rules
  INPUT_VALIDATION: {
    // Generic string, allows letters, numbers, and common punctuation.
    // Disallows script tags and other potentially harmful characters.
    STRING_REGEX: /^[a-zA-Z0-9\s.,'!?()-]*$/,
    MAX_STRING_LENGTH: 256,
    MAX_TEXTAREA_LENGTH: 2048,
  },

  // Client-side encryption settings
  // WARNING: This is for obfuscation only, not true security.
  // A determined user can extract this key from the client-side code.
  ENCRYPTION_KEY: 'deadpool-secret-key-for-local-obfuscation',

  // Rate limiting settings (for UI, not a security feature)
  UI_DEBOUNCE_TIME: 300, // ms, for preventing rapid form submissions
  UI_THROTTLE_TIME: 1000, // ms, for limiting frequent actions
};