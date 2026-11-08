import { supabase } from '@/lib/customSupabaseClient';
import { handleSupabaseError } from '@/utils/supabaseHelpers';

// This file is a stub for organization, as the query logic is
// now within the specific service files (predictionService, settingsService).

/**
 * Fetches predictions for a user.
 * @param {string} userId - The ID of the user.
 * @returns {Promise<Array>} A list of predictions.
 */
export async function queryPredictions(userId) {
    if (!userId) return [];
    const { data, error } = await supabase
        .from('predictions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
    handleSupabaseError(error, 'querying predictions');
    return data || [];
}

/**
 * Fetches user settings.
 * @param {string} userId - The ID of the user.
 * @returns {Promise<object>} The user's settings.
 */
export async function queryUserSettings(userId) {
    if (!userId) return null;
    const { data, error } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', userId)
        .single();
    handleSupabaseError(error, 'querying user settings');
    return data;
}

// Stubs for other query functions
export const querySyncLogs = async () => { console.log('querySyncLogs stub'); return []; }
export const queryAlerts = async () => { console.log('queryAlerts stub'); return []; }
export const queryApiKeys = async () => { console.log('queryApiKeys stub'); return []; }