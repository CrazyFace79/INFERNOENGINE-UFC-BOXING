/**
 * @fileoverview Centralized configuration for third-party APIs.
 *
 * IMPORTANT: API keys should NOT be stored here. They should be stored as
 * Supabase secrets and accessed via Edge Functions. This config is for
 * non-sensitive information like base URLs, endpoints, and retry logic.
 */

const API_RETRY_CONFIG = {
  retries: 3, // Number of retries on failure
  initialDelayMs: 1000, // Initial delay before the first retry
  factor: 2, // Exponential backoff factor (e.g., 1s, 2s, 4s)
};

const API_TIMEOUT_MS = 15000; // 15 seconds

export const apiConfig = {
  // --- API Football (via RapidAPI) ---
  football: {
    baseURL: 'https://api-football-v1.p.rapidapi.com/v3/',
    endpoints: {
      leagues: 'leagues',
      teams: 'teams',
      standings: 'standings',
      fixtures: 'fixtures',
      players: 'players/squads',
    },
    retry: API_RETRY_CONFIG,
    timeout: API_TIMEOUT_MS,
  },

  // --- NBA Stats API (via RapidAPI) ---
  nba: {
    baseURL: 'https://nba-stats-db.p.rapidapi.com/',
    endpoints: {
      players: 'player',
      teams: 'team',
      games: 'game',
    },
    retry: API_RETRY_CONFIG,
    timeout: API_TIMEOUT_MS,
  },

  // --- UFC Stats API (Example, provider may vary) ---
  ufc: {
    baseURL: 'https://ufc-data-api.p.rapidapi.com/',
    endpoints: {
      fighters: 'fighters',
      events: 'events',
      fights: 'fights',
    },
    retry: API_RETRY_CONFIG,
    timeout: API_TIMEOUT_MS,
  },

  // --- Boxing Live Data API (Example) ---
  boxing: {
    baseURL: 'https://boxing-live-data.p.rapidapi.com/',
    endpoints: {
      boxers: 'boxers',
      fights: 'fights',
      events: 'events',
    },
    retry: API_RETRY_CONFIG,
    timeout: API_TIMEOUT_MS,
  },

  // --- API-Tennis (Example) ---
  tennis: {
    baseURL: 'https://api-tennis.p.rapidapi.com/',
    endpoints: {
      players: 'players',
      matches: 'matches',
      events: 'events',
    },
    retry: API_RETRY_CONFIG,
    timeout: API_TIMEOUT_MS,
  },

  // --- K1/Kickboxing (Placeholder) ---
  k1: {
    baseURL: 'https://kickboxing-api.example.com/v1/',
    endpoints: {
      fighters: 'fighters',
      fights: 'fights',
      events: 'events',
    },
    retry: API_RETRY_CONFIG,
    timeout: API_TIMEOUT_MS,
  },
};