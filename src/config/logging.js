import { supabase } from '@/lib/customSupabaseClient';
import { FEATURE_FLAGS } from './featureFlags';

/**
 * Centralized logging service.
 */

/**
 * Logs a message to the console and optionally to Supabase.
 * @param {'INFO' | 'WARN' | 'ERROR'} level - The log level.
 * @param {string} message - The message to log.
 * @param {object} [context={}] - Additional context to include with the log.
 */
const log = async (level, message, context = {}) => {
  const logEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    context: JSON.stringify(context),
  };

  // Always log to console for development
  switch (level) {
    case 'ERROR':
      console.error(logEntry.message, logEntry.context);
      break;
    case 'WARN':
      console.warn(logEntry.message, logEntry.context);
      break;
    default:
      console.log(logEntry.message, logEntry.context);
      break;
  }

  // Log to Supabase if enabled
  if (FEATURE_FLAGS.ENABLE_REMOTE_LOGGING) {
    try {
      const { error } = await supabase.from('app_logs').insert({
        level,
        message,
        context
      });
      if (error) {
        console.error('Failed to write log to Supabase:', error);
      }
    } catch (e) {
      console.error('Exception while logging to Supabase:', e);
    }
  }
};

export const logInfo = (message, context) => log('INFO', message, context);
export const logWarn = (message, context) => log('WARN', message, context);
export const logError = (error, context) => {
    const message = error instanceof Error ? error.message : String(error);
    const errorContext = {
      ...context,
      stack: error instanceof Error ? error.stack : undefined,
    };
    log('ERROR', message, errorContext);
};