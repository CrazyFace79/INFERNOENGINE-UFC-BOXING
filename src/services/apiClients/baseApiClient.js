import { apiErrorHandler } from '@/utils/apiErrorHandler';
import { apiRetry } from '@/utils/apiRetry';
import { getFromLocalStorage, saveToLocalStorage } from '@/utils/storageHelpers';

/**
 * Base class for API clients, providing common functionality for
 * making requests, handling errors, retrying, and caching.
 */
export class BaseApiClient {
  constructor(config) {
    this.baseURL = config.baseURL;
    this.endpoints = config.endpoints;
    this.retryConfig = config.retry;
    this.timeout = config.timeout;
    this.cachePrefix = `api_cache_${config.baseURL}`;
  }

  /**
   * Makes a request to a Supabase Edge Function which then calls the third-party API.
   * @param {string} functionName - The name of the Supabase Edge Function to invoke.
   * @param {object} [options={}] - Options for the request.
   * @param {object} [options.body] - The request body.
   * @param {object} [options.params] - Query parameters to append to the URL.
   * @param {boolean} [options.useCache=true] - Whether to use caching.
   * @param {number} [options.cacheTTL=3600] - Cache Time-To-Live in seconds (default: 1 hour).
   * @returns {Promise<any>} The response data from the API.
   */
  async request(functionName, options = {}) {
    const { body, params, useCache = true, cacheTTL = 3600 } = options;

    const cacheKey = `${this.cachePrefix}_${functionName}_${JSON.stringify(params || {})}_${JSON.stringify(body || {})}`;
    
    // 1. Check cache
    if (useCache) {
      const cachedData = getFromLocalStorage(cacheKey);
      if (cachedData && (Date.now() - cachedData.timestamp < cacheTTL * 1000)) {
        return cachedData.data;
      }
    }

    // 2. Define the fetch operation
    const fetchOperation = async () => {
      // In a real app, this would invoke a Supabase Edge Function
      // For now, we simulate this by returning a placeholder.
      console.log(`[BaseApiClient] Invoking Edge Function: ${functionName} with params:`, params);
      
      // Placeholder: This is where you would use supabase.functions.invoke()
      // const { data, error } = await supabase.functions.invoke(functionName, {
      //   body: { ...body, params },
      // });
      // if (error) throw new Error(error.message);
      // return data;

      // Simulating a successful response for demonstration purposes
      return Promise.resolve({
        success: true,
        message: `Simulated data from ${functionName}`,
        data: [],
      });
    };

    try {
      // 3. Execute with retry logic
      const responseData = await apiRetry(() => fetchOperation(), this.retryConfig);

      // 4. Save to cache
      if (useCache) {
        saveToLocalStorage(cacheKey, {
          data: responseData,
          timestamp: Date.now(),
        });
      }

      return responseData;
    } catch (error) {
      // 5. Handle final error after retries
      return apiErrorHandler(error, { functionName, params });
    }
  }
}