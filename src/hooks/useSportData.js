import { useState, useEffect } from 'react';
import { getSportData } from '@/services/mockDataService';
import { AppConfig } from '@/config/appConfig';
import { cache } from '@/utils/cache';

export const useSportData = (sport) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      const cacheKey = `sport_data_${sport}`;

      try {
        // Try to get data from cache first
        const cachedData = cache.get(cacheKey);
        if (cachedData) {
          setData(cachedData);
          setLoading(false);
          return;
        }

        // If not in cache, fetch from service
        const result = await getSportData(sport);
        setData(result);
        // Store result in cache
        cache.set(cacheKey, result, AppConfig.SPORT_DATA_CACHE_DURATION);
      } catch (err) {
        setError(err);
        console.error(`Failed to fetch data for ${sport}:`, err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [sport]);

  return { data, loading, error };
};