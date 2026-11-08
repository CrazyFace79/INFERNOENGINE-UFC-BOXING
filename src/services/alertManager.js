import { supabase } from '@/lib/customSupabaseClient';
import { handleSupabaseError } from '@/utils/supabaseHelpers';

/**
 * Creates a new alert in the database.
 * @param {{type: string, message: string, details: object, severity: string}} alertData - The data for the alert.
 * @returns {Promise<object>} The created alert.
 */
export const createAlert = async (alertData) => {
    if (!alertData.type || !alertData.message) {
        throw new Error("Alert type and message are required.");
    }
    const { data, error } = await supabase
        .from('alerts')
        .insert([alertData])
        .select()
        .single();
    
    handleSupabaseError(error, 'creating alert');
    return data;
};

/**
 * Fetches unread alerts for a user.
 * Since auth is disabled, this is a stub.
 * @returns {Promise<Array>} A list of alerts.
 */
export const getUnreadAlerts = async () => {
    console.log("Alert fetching is disabled as user authentication is removed.");
    return [];
};