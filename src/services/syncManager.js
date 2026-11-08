import { supabase } from '@/lib/customSupabaseClient';
import { handleSupabaseError } from '@/utils/supabaseHelpers';

/**
 * Orchestrates a sync operation by calling an edge function.
 * @param {string} syncFunction - The name of the sync edge function to call.
 * @returns {Promise<object>} The result of the sync operation.
 */
const runSync = async (syncFunction) => {
    const { data, error } = await supabase.functions.invoke(syncFunction);

    if (error) {
        await logSync(syncFunction, 'failure', error.message, 0, 0, 0);
        handleSupabaseError(error, `running sync function ${syncFunction}`);
    }

    await logSync(syncFunction, data.status, data.message, data.added, data.updated, data.duration);
    return data;
};

/**
 * Logs the result of a sync operation to the sync_logs table.
 * @param {string} serviceName - The name of the service that was synced.
 * @param {string} status - 'success' or 'failure'.
 * @param {string} message - A message describing the outcome.
 * @param {number} recordsAdded - Number of records added.
 * @param {number} recordsUpdated - Number of records updated.
 * @param {number} syncDurationMs - The duration of the sync in milliseconds.
 */
const logSync = async (serviceName, status, message, recordsAdded, recordsUpdated, syncDurationMs) => {
    const { error } = await supabase.from('sync_logs').insert({
        service_name: serviceName,
        status,
        message,
        records_added: recordsAdded,
        records_updated: recordsUpdated,
        sync_duration_ms: syncDurationMs,
    });

    if (error) {
        console.error("Error logging sync operation:", error);
        // We don't throw here to avoid an infinite loop of errors
    }
};

export const syncUfc = () => runSync('sync-ufc');
export const syncFootball = () => runSync('sync-football');
export const syncNba = () => runSync('sync-nba');