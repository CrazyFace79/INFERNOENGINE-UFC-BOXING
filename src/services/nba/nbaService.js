import { supabase } from '@/lib/customSupabaseClient';

/**
 * Fetches a list of NBA players from Supabase.
 * @returns {Promise<Array<object>>} A list of players.
 */
export const getPlayers = async () => {
  const { data, error } = await supabase.from('nba_players').select('*');
  if (error) {
    console.error('Error fetching NBA players:', error);
    return [];
  }
  return data;
};

/**
 * Fetches a list of NBA teams from Supabase.
 * @returns {Promise<Array<object>>} A list of teams.
 */
export const getTeams = async () => {
  const { data, error } = await supabase.from('nba_teams').select('*');
  if (error) {
    console.error('Error fetching NBA teams:', error);
    return [];
  }
  return data;
};

/**
 * Fetches upcoming NBA games from Supabase.
 * @returns {Promise<Array<object>>} A list of games.
 */
export const getUpcomingGames = async () => {
  const { data, error } = await supabase
    .from('nba_games')
    .select('*')
    .gt('game_date', new Date().toISOString())
    .order('game_date', { ascending: true });
    
  if (error) {
    console.error('Error fetching upcoming games:', error);
    return [];
  }
  return data;
};