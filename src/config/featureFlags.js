/**
 * @fileoverview Centralized feature flags.
 * Use environment variables to override these in production.
 */

const getFlag = (name, defaultValue) => {
  const envVar = `VITE_FEATURE_${name.toUpperCase()}`;
  const value = import.meta.env[envVar];
  return value ? value === 'true' : defaultValue;
};

export const FEATURE_FLAGS = {
  // If true, the app runs entirely on mock data, ignoring real API keys or settings.
  FORCE_SIMULATION_MODE: getFlag('FORCE_SIMULATION_MODE', true),

  // Enables the "JARVIS" assistant center.
  ENABLE_ASSISTANT: getFlag('ENABLE_ASSISTANT', true),
  
  // Enables logging of errors and other events to Supabase.
  ENABLE_REMOTE_LOGGING: getFlag('ENABLE_REMOTE_LOGGING', true),

  // Enables detailed performance monitoring.
  ENABLE_PERFORMANCE_MONITOR: getFlag('ENABLE_PERFORMANCE_MONITOR', false),
};