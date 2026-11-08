import { supabase } from '@/lib/customSupabaseClient';

/**
 * Fetches a list of MLB teams from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of teams.
 */
export const getTeams = async () => {
  console.log('getTeams (MLB) stub called');
  return Promise.resolve([]);
};

/**
 * Fetches a list of MLB players from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of players.
 */
export const getPlayers = async () => {
  console.log('getPlayers (MLB) stub called');
  return Promise.resolve([]);
};

/**
 * Fetches upcoming MLB games from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of games.
 */
export const getUpcomingGames = async () => {
  console.log('getUpcomingGames (MLB) stub called');
  return Promise.resolve([]);
};