/**
 * A utility function to retry an async operation with exponential backoff.
 * @param {() => Promise<any>} operation - The async function to execute.
 * @param {object} config - Configuration for the retry logic.
 * @param {number} config.retries - The maximum number of retries.
 * @param {number} config.initialDelayMs - The initial delay in milliseconds.
 * @param {number} config.factor - The exponential factor.
 * @returns {Promise<any>} The result of the operation if successful.
 * @throws Will throw the last error if all retries fail.
 */
export const apiRetry = async (operation, config) => {
  let lastError;
  let delay = config.initialDelayMs;

  for (let i = 0; i <= config.retries; i++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (i < config.retries) {
        console.warn(`[apiRetry] Operation failed. Retrying in ${delay}ms... (Attempt ${i + 1}/${config.retries})`);
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= config.factor;
      }
    }
  }

  console.error('[apiRetry] Operation failed after all retries.', { lastError });
  throw lastError;
};