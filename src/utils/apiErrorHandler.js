/**
 * Centralized error handler for API requests.
 * Logs the error and returns a standardized error object.
 *
 * @param {Error} error - The error object caught.
 * @param {object} context - Contextual information about the request.
 * @param {string} context.functionName - The name of the Supabase function that was called.
 * @param {object} context.params - The parameters sent with the request.
 * @returns {{ success: false, error: string, details: any }}
 */
export const apiErrorHandler = (error, context = {}) => {
  const errorMessage = `API Error in ${context.functionName || 'unknown function'}: ${error.message}`;
  
  console.error(errorMessage, {
    context,
    originalError: error,
  });

  // In a real app, you might send this to a logging service like Sentry or Logflare.
  // logToRemoteService('error', errorMessage, { context, stack: error.stack });

  return {
    success: false,
    error: 'An error occurred while fetching data. Please try again later.',
    details: errorMessage, // For debugging
  };
};