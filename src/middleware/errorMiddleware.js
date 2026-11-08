// This is a conceptual file for client-side error handling strategy.
// In React, this is primarily handled by Error Boundaries.
// This file can define a global error handling function.

import logger from '@/utils/logger';

/**
 * A global error handler to catch unhandled promise rejections and other
 * uncaught exceptions that might not be caught by React's Error Boundaries.
 */
export const setupGlobalErrorHandler = () => {
  window.addEventListener('error', (event) => {
    logger.error('Global uncaught error:', event.error);
  });

  window.addEventListener('unhandledrejection', (event) => {
    logger.error('Global unhandled promise rejection:', event.reason);
  });

  logger.info('Global error handlers have been set up.');
};

// To use this, you would call setupGlobalErrorHandler() once in your app's entry point,
// for example, in main.jsx.