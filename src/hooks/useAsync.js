import { useState, useCallback } from 'react';

/**
 * A hook to manage the state of an asynchronous function call.
 * @param {Function} asyncFunction - The async function to execute.
 * @returns {{ execute: Function, loading: boolean, data: any, error: Error|null }}
 */
export const useAsync = (asyncFunction) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setData(null);
    setError(null);
    try {
      const result = await asyncFunction(...args);
      setData(result);
      return result;
    } catch (e) {
      setError(e);
      throw e;
    } finally {
      setLoading(false);
    }
  }, [asyncFunction]);

  return { execute, loading, data, error };
};