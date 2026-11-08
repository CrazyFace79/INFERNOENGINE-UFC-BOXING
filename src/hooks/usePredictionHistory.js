import { useState, useEffect, useCallback } from 'react';
import { getPredictions as fetchPredictions } from '@/services/predictionService';

export const usePredictionHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadHistory = useCallback(async () => {
    // Without a user, we can't fetch history.
    setLoading(true);
    setError("User authentication is required to view prediction history.");
    setHistory([]);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  return {
    history,
    loading,
    error,
  };
};