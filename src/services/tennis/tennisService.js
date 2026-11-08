import { supabase } from '@/lib/customSupabaseClient';

/**
 * Fetches a list of tennis players from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of players.
 */
export const getPlayers = async () => {
  console.log('getPlayers (tennis) stub called');
  return Promise.resolve([]);
};

/**
 * Fetches upcoming tennis matches from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of matches.
 */
export const getUpcomingMatches = async () => {
  console.log('getUpcomingMatches (tennis) stub called');
  return Promise.resolve([]);
};

/**
 * Fetches a list of tennis tournaments from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of tournaments.
 */
export const getTournaments = async () => {
  console.log('getTournaments (tennis) stub called');
  return Promise.resolve([]);
};