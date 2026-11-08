import { supabase } from '@/lib/customSupabaseClient';

/**
 * Fetches a list of NFL teams from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of teams.
 */
export const getTeams = async () => {
  console.log('getTeams (NFL) stub called');
  return Promise.resolve([]);
};

/**
 * Fetches a list of NFL players from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of players.
 */
export const getPlayers = async () => {
  console.log('getPlayers (NFL) stub called');
  return Promise.resolve([]);
};

/**
 * Fetches upcoming NFL games from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of games.
 */
export const getUpcomingGames = async () => {
  console.log('getUpcomingGames (NFL) stub called');
  return Promise.resolve([]);
};