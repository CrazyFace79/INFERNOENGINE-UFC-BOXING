import { supabase } from '@/lib/customSupabaseClient';

/**
 * Fetches a list of F1 drivers from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of drivers.
 */
export const getDrivers = async () => {
  console.log('getDrivers (F1) stub called');
  return Promise.resolve([]);
};

/**
 * Fetches a list of F1 teams from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of teams.
 */
export const getTeams = async () => {
  console.log('getTeams (F1) stub called');
  return Promise.resolve([]);
};

/**
 * Fetches upcoming F1 races from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of races.
 */
export const getUpcomingRaces = async () => {
  console.log('getUpcomingRaces (F1) stub called');
  return Promise.resolve([]);
};