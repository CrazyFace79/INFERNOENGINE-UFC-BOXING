import { supabase } from '@/lib/customSupabaseClient';

/**
 * Fetches a list of NHL teams from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of teams.
 */
export const getTeams = async () => {
  console.log('getTeams (NHL) stub called');
  return Promise.resolve([]);
};

/**
 * Fetches a list of NHL players from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of players.
 */
export const getPlayers = async () => {
  console.log('getPlayers (NHL) stub called');
  return Promise.resolve([]);
};

/**
 * Fetches upcoming NHL games from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of games.
 */
export const getUpcomingGames = async () => {
  console.log('getUpcomingGames (NHL) stub called');
  return Promise.resolve([]);
};