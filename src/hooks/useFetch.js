import { useState, useEffect, useCallback } from 'react';

// A simple in-memory cache
const cache = new Map();

/**
 * A hook for fetching data with built-in caching, loading, and error states.
 * @param {string} url - The URL to fetch from.
 * @param {object} [options={}] - Fetch options.
 * @param {number} [cacheDuration=300000] - Cache duration in milliseconds (5 minutes).
 * @returns {{ data: any, loading: boolean, error: Error|null, refetch: Function }}
 */
export const useFetch = (url, options = {}, cacheDuration = 300000) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const stringifiedOptions = JSON.stringify(options);
  const cacheKey = url + stringifiedOptions;

  const fetchData = useCallback(async (forceRefetch = false) => {
    setLoading(true);

    if (!forceRefetch && cache.has(cacheKey)) {
      const cached = cache.get(cacheKey);
      if (Date.now() - cached.timestamp < cacheDuration) {
        setData(cached.data);
        setLoading(false);
        return;
      } else {
        cache.delete(cacheKey); // Expired cache
      }
    }

    try {
      const response = await fetch(url, options);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      cache.set(cacheKey, { data: result, timestamp: Date.now() });
      setData(result);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, [url, stringifiedOptions, cacheKey, cacheDuration]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refetch = () => fetchData(true);

  return { data, loading, error, refetch };
};