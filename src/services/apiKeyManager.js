import { supabase } from '@/lib/customSupabaseClient';
import { handleSupabaseError } from '@/utils/supabaseHelpers';

// NOTE: Storing and handling API keys on the client-side is INSECURE.
// These functions are for demonstration purposes only. In a real application,
// this logic would be handled on a secure backend, and the client would
// never see the raw API keys. The keys would be stored encrypted in the database.

/**
 * Saves or updates an API key. (INSECURE DEMO)
 * @param {{service_name: string, api_key: string}} keyData - The key data to save.
 * @returns {Promise<object>} The saved key data (without the key).
 */
export const saveApiKey = async ({ service_name, api_key }) => {
    console.warn("INSECURE: Saving API key from client. This is for demonstration only.");
    const { data, error } = await supabase
        .from('api_keys')
        .upsert({ service_name, api_key }, { onConflict: 'service_name' })
        .select('id, service_name, last_used')
        .single();
    
    handleSupabaseError(error, 'saving API key');
    return data;
};

/**
 * Fetches stored API keys (names only).
 * @returns {Promise<Array>} A list of stored key services.
 */
export const getApiKeys = async () => {
    const { data, error } = await supabase
        .from('api_keys')
        .select('id, service_name, last_used');
    
    handleSupabaseError(error, 'fetching API keys');
    return data || [];
};

/**
 * Deletes an API key. (INSECURE DEMO)
 * @param {string} service_name - The service name of the key to delete.
 * @returns {Promise<void>}
 */
export const deleteApiKey = async (service_name) => {
    console.warn("INSECURE: Deleting API key from client. This is for demonstration only.");
    const { error } = await supabase
        .from('api_keys')
        .delete()
        .eq('service_name', service_name);
    
    handleSupabaseError(error, 'deleting API key');
};