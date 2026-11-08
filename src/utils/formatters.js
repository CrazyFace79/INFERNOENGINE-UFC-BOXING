/**
 * Formats a number as a currency string.
 * @param {number | null | undefined} value The number to format.
 * @param {string} currency The currency code (e.g., 'USD').
 * @returns {string} The formatted currency string or empty string.
 */
import { isEN, LOCALE } from '@/i18n/tt';
export const formatCurrency = (value, currency = isEN ? 'USD' : 'EUR') => {
  if (typeof value !== 'number') return '';
  return new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

/**
 * Formats American odds with a '+' for positive odds.
 * @param {number | null | undefined} odds The American odds value.
 * @returns {string} The formatted odds string or empty string.
 */
export const formatAmericanOdds = (odds) => {
  if (typeof odds !== 'number') return '';
  if (odds > 0) {
    return `+${Math.round(odds)}`;
  }
  return String(Math.round(odds));
};

/**
 * Formats a date string into a more readable format.
 * @param {string | Date | null | undefined} date The date to format.
 * @param {object} options Intl.DateTimeFormat options.
 * @returns {string} The formatted date string or empty string.
 */
export const formatDate = (date, options = { year: 'numeric', month: 'short', day: 'numeric' }) => {
  if (!date) return '';
  try {
    const d = new Date(date);
    // Check if date is valid
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-US', options);
  } catch (error) {
    return ''; // Return empty string if date is invalid
  }
};

/**
 * Formats a number as a percentage.
 * @param {number | null | undefined} value The number to format (e.g., 0.55).
 * @returns {string} The formatted percentage string or empty string.
 */
export const formatPercentage = (value) => {
  if (typeof value !== 'number') return '';
  return `${(value * 100).toFixed(1)}%`;
};