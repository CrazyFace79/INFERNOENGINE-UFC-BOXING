import { corsHeaders } from './cors.ts';

/**
 * Standardized error handler for Edge Functions.
 * @param error - The error object.
 * @param functionName - The name of the function where the error occurred.
 * @returns A standard JSON error response.
 */
export function handleError(error: Error, functionName: string) {
  console.error(`Error in ${functionName}:`, error);
  
  return new Response(JSON.stringify({ error: error.message || 'An internal server error occurred.' }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    status: 500,
  });
}