import { supabase } from '@/lib/customSupabaseClient';

/**
 * Fetches a list of eSports teams from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of teams.
 */
export const getTeams = async () => {
  console.log('getTeams (esports) stub called');
  return Promise.resolve([]);
};

/**
 * Fetches a list of eSports players from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of players.
 */
export const getPlayers = async () => {
  console.log('getPlayers (esports) stub called');
  return Promise.resolve([]);
};

/**
 * Fetches upcoming eSports matches from Supabase (stub).
 * @returns {Promise<Array<object>>} A list of matches.
 */
export const getUpcomingMatches = async () => {
  console.log('getUpcomingMatches (esports) stub called');
  return Promise.resolve([]);
};