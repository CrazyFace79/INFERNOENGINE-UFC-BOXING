import { supabase } from '@/lib/customSupabaseClient';

/**
 * Fetches a list of K1 fighters from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of fighters.
 */
export const getFighters = async () => {
  console.log('getFighters (K1) stub called');
  return Promise.resolve([]);
};

/**
 * Fetches upcoming K1 fights from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of fights.
 */
export const getUpcomingFights = async () => {
  console.log('getUpcomingFights (K1) stub called');
  return Promise.resolve([]);
};

/**
 * Fetches a list of K1 events from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of events.
 */
export const getEvents = async () => {
  console.log('getEvents (K1) stub called');
  return Promise.resolve([]);
};