import { supabase } from '@/lib/customSupabaseClient';
import { handleSupabaseError } from '@/utils/supabaseHelpers';

const defaultSettings = {
  simulation_mode: true,
  bankroll: 1000,
  kelly_fraction: 0.25,
  min_edge: 0.05,
  max_risk: 0.8,
};

export const getSettings = async (userId) => {
  if (!userId) return defaultSettings;

  const { data, error } = await supabase
    .from('user_settings')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error && error.code !== 'PGRST116') { // Ignore "no rows" error
    handleSupabaseError(error, 'fetching settings');
  }
  
  return data || defaultSettings;
};

export const updateSettings = async (userId, settings) => {
  if (!userId) {
    console.warn("Cannot update settings without user ID.");
    return settings; // Return local settings if no user
  }

  const { data, error } = await supabase
    .from('user_settings')
    .upsert({ ...settings, user_id: userId, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
    .select()
    .single();
  
  handleSupabaseError(error, 'saving settings');
  return data;
};