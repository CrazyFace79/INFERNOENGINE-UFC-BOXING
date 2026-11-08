import { supabase } from '@/lib/customSupabaseClient';

/**
 * Fetches a list of boxers from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of boxers.
 */
export const getBoxers = async () => {
  console.log('getBoxers stub called');
  return Promise.resolve([]);
};

/**
 * Fetches upcoming boxing fights from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of fights.
 */
export const getUpcomingFights = async () => {
  console.log('getUpcomingFights (boxing) stub called');
  return Promise.resolve([]);
};

/**
 * Fetches a list of boxing events from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of events.
 */
export const getEvents = async () => {
  console.log('getEvents (boxing) stub called');
  return Promise.resolve([]);
};