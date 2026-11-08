import { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import logger from '@/utils/logger';

export function useAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('alerts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) {
        logger.error('Error fetching alerts:', error);
        setAlerts([]); // Return empty array on error
      } else {
        setAlerts(data || []); // Ensure data is not null
      }
      setLoading(false);
    };

    fetchAlerts();
  }, []);

  return { alerts, loading };
}