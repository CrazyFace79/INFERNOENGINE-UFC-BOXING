/**
 * @fileoverview Utility functions for date manipulation and formatting.
 */

/**
 * Formats a date string or Date object into a readable format (e.g., "Nov 18, 2025").
 * @param {string|Date} dateInput - The date to format.
 * @returns {string} The formatted date string, or 'Date TBD' if input is invalid.
 */
export const formatDate = (dateInput) => {
  if (!dateInput) return 'Date TBD';
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return 'Invalid Date';
  
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

/**
 * Calculates the time remaining until a future date and returns a human-readable string.
 * @param {string|Date} futureDateInput - The future date.
 * @returns {string} A string like "in 3 days", "in 12 hours", "starts soon", or "Event has started".
 */
export const timeUntilEvent = (futureDateInput) => {
  if (!futureDateInput) return '';
  const futureDate = new Date(futureDateInput);
  const now = new Date();

  if (isNaN(futureDate.getTime())) return 'Invalid date';

  const diffMs = futureDate.getTime() - now.getTime();
  if (diffMs <= 0) return 'Event has started';

  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays > 1) return `in ${diffDays} days`;
  if (diffDays === 1) return 'in 1 day';

  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  if (diffHours > 1) return `in ${diffHours} hours`;
  if (diffHours === 1) return 'in 1 hour';

  return 'starts soon';
};