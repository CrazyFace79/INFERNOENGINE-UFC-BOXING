/**
 * @fileoverview Centralized application constants.
 */

// --- AI Model & Risk Parameters ---
export const RISK_LEVELS = {
  VERY_LOW: { score: 15, label: 'Very Low', color: 'text-green-400' },
  LOW: { score: 30, label: 'Low', color: 'text-blue-400' },
  MEDIUM: { score: 50, label: 'Medium', color: 'text-yellow-400' },
  HIGH: { score: 75, label: 'High', color: 'text-orange-400' },
  VERY_HIGH: { score: 100, label: 'Very High', color: 'text-red-400' },
};

export const VALUE_OPPORTUNITY_THRESHOLD = 5.0; // Minimum +EV percentage to be considered a "value opportunity".

// --- General Betting Constants ---
export const MIN_ODDS = 1.01;
export const MAX_STAKE_PERCENTAGE = 0.25; // Maximum percentage of bankroll to stake on a single bet.

// --- API & Sync ---
export const API_TIMEOUT_MS = 15000; // 15 seconds for API requests.

// --- UI Constants ---
export const TOAST_DURATION = 5000; // 5 seconds for toast notifications.

// --- Storage Keys ---
export const STORAGE_KEYS = {
  USER_SETTINGS: 'deadpool_user_settings',
  PREDICTION_HISTORY: 'deadpool_prediction_history',
};