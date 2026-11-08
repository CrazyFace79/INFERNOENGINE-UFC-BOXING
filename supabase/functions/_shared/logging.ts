/**
 * Logs the result of a sync operation to the sync_logs table.
 * @param supabase - The Supabase admin client.
 * @param service_name - The name of the sync service (e.g., 'sync-ufc-data').
 * @param status - 'success', 'error', or 'skipped'.
 * @param message - A descriptive message of the outcome.
 * @param records_added - The number of new records inserted.
 * @param records_updated - The number of existing records updated.
 * @param sync_duration_ms - The total duration of the sync in milliseconds.
 */
export async function logSyncResult(
  supabase: any,
  service_name: string,
  status: 'success' | 'error' | 'skipped',
  message: string,
  records_added: number,
  records_updated: number,
  sync_duration_ms: number
) {
  const { error } = await supabase.from('sync_logs').insert({
    service_name,
    status,
    message,
    records_added,
    records_updated,
    sync_duration_ms,
  });

  if (error) {
    console.error(`Failed to log sync result for ${service_name}:`, error.message);
  }
}