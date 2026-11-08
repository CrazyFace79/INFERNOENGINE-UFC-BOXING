import { useState, useEffect, useCallback } from 'react';
import { cache } from '@/utils/cache';

/**
 * A React hook to interact with the global cache utility.
 * @param {string} key - The key for the cache entry.
 * @param {any} [initialValue=null] - The initial value if the cache is empty.
 * @returns {[any, Function]} A stateful value, and a function to update it.
 */
export const useCache = (key, initialValue = null) => {
  const [cachedValue, setCachedValue] = useState(() => {
    const value = cache.get(key);
    return value !== null ? value : initialValue;
  });

  const setValue = useCallback((value, ttl) => {
    cache.set(key, value, ttl);
    setCachedValue(value);
  }, [key]);

  // Optional: could add a listener to the cache for cross-component updates
  // For now, this hook provides a simple get/set interface.

  return [cachedValue, setValue];
};