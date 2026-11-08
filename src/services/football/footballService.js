import { supabase } from '@/lib/customSupabaseClient';

/**
 * Fetches a list of football teams from Supabase.
 * @returns {Promise<Array<object>>} A list of teams.
 */
export const getTeams = async () => {
  const { data, error } = await supabase.from('football_teams').select('*');
  if (error) {
    console.error('Error fetching football teams:', error);
    return [];
  }
  return data;
};

/**
 * Fetches upcoming football matches from Supabase.
 * @returns {Promise<Array<object>>} A list of matches.
 */
export const getUpcomingMatches = async () => {
  const { data, error } = await supabase
    .from('football_matches')
    .select('*')
    .gt('match_date', new Date().toISOString())
    .order('match_date', { ascending: true });
    
  if (error) {
    console.error('Error fetching upcoming matches:', error);
    return [];
  }
  return data;
};

/**
 * Fetches a list of football leagues from Supabase.
 * @returns {Promise<Array<object>>} A list of leagues.
 */
export const getLeagues = async () => {
  const { data, error } = await supabase.from('football_leagues').select('*');
  if (error) {
    console.error('Error fetching football leagues:', error);
    return [];
  }
  return data;
};