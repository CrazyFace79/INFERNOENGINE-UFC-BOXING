import { useState, useEffect } from 'react';
import { sportsDataService } from '@/services/sportsDataService';
import logger from '@/utils/logger';
import { appCache } from '@/utils/cache';

export function useUpcomingEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvents = async () => {
      const cacheKey = 'upcomingEvents_flat'; // New cache key for flat array
      const cachedData = appCache.get(cacheKey);

      if (cachedData) {
        setEvents(cachedData);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const data = await sportsDataService.getUpcomingEvents();
        
        // CRITICAL FIX: Ensure the data returned is always an array.
        const eventsArray = Array.isArray(data) ? data : [];
        
        setEvents(eventsArray);
        appCache.set(cacheKey, eventsArray);
        setError(null);
      } catch (err) {
        logger.error('Failed to fetch upcoming events:', err);
        setError('Failed to load events. Please try again later.');
        setEvents([]); // Set to empty array on error
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // Return a flat array of events
  return { events, loading, error };
}