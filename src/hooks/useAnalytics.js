import { useState, useEffect } from 'react';
import { analyticsService } from '@/services/analyticsService';
import logger from '@/utils/logger';
import { appCache } from '@/utils/cache';

const fallbackMetrics = {
  overallMetrics: {
    winRate: 0,
    roi: 0,
    totalPnl: 0,
    totalBets: 0,
    wins: 0,
    losses: 0,
  },
  bySport: {},
};

export function useAnalytics() {
  const [analytics, setAnalytics] = useState(fallbackMetrics);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      const cacheKey = 'userAnalytics';
      const cachedData = appCache.get(cacheKey);

      if (cachedData) {
        setAnalytics(cachedData);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const data = await analyticsService.getUserAnalytics();
        // Ensure data is not null and has overallMetrics, otherwise use fallback
        const finalData = data && data.overallMetrics ? data : fallbackMetrics;
        setAnalytics(finalData);
        appCache.set(cacheKey, finalData);
        setError(null);
      } catch (err) {
        logger.error('Failed to fetch user analytics:', err);
        setError('Failed to load analytics data.');
        setAnalytics(fallbackMetrics); // Set to fallback on error
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  return { analytics, loading, error };
}