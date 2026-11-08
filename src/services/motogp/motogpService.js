import { supabase } from '@/lib/customSupabaseClient';

/**
 * Fetches a list of MotoGP riders from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of riders.
 */
export const getRiders = async () => {
  console.log('getRiders (MotoGP) stub called');
  return Promise.resolve([]);
};

/**
 * Fetches a list of MotoGP teams from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of teams.
 */
export const getTeams = async () => {
  console.log('getTeams (MotoGP) stub called');
  return Promise.resolve([]);
};

/**
 * Fetches upcoming MotoGP races from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of races.
 */
export const getUpcomingRaces = async () => {
  console.log('getUpcomingRaces (MotoGP) stub called');
  return Promise.resolve([]);
};