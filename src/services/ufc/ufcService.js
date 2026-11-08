import { supabase } from '@/lib/customSupabaseClient';

/**
 * Fetches a list of fighters from Supabase.
 * @returns {Promise<Array<object>>} A list of fighters.
 */
export const getFighters = async () => {
  const { data, error } = await supabase.from('fighters').select('*');
  if (error) {
    console.error('Error fetching fighters:', error);
    return [];
  }
  return data;
};

/**
 * Fetches upcoming UFC fights from Supabase.
 * @returns {Promise<Array<object>>} A list of fights.
 */
export const getUpcomingFights = async () => {
  const { data, error } = await supabase
    .from('fights')
    .select('*, fighter1:fighters!fighter1_id(*), fighter2:fighters!fighter2_id(*)')
    .gt('scheduled_date', new Date().toISOString())
    .order('scheduled_date', { ascending: true });
    
  if (error) {
    console.error('Error fetching upcoming fights:', error);
    return [];
  }
  return data;
};

/**
 * Fetches a list of UFC events from Supabase.
 * @returns {Promise<Array<object>>} A list of events.
 */
export const getEvents = async () => {
  const { data, error } = await supabase.from('ufc_events').select('*');
  if (error) {
    console.error('Error fetching UFC events:', error);
    return [];
  }
  return data;
};