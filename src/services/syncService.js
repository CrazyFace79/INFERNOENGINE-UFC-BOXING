import { supabase } from '@/lib/customSupabaseClient';
import { ufcApiClient } from './apiClients/ufcApiClient';
import { footballApiClient } from './apiClients/footballApiClient';
// Import other clients as needed...

import { ingestUfcData } from './dataIngestion/ufcDataIngestion';
import { ingestFootballData } from './dataIngestion/footballDataIngestion';
// Import other ingestion services...

/**
 * Logs the result of a sync operation to the database.
 */
async function logSyncResult(serviceName, status, message, details = {}) {
  const { error } = await supabase.from('sync_logs').insert({
    service_name: serviceName,
    status,
    message,
    ...details,
  });
  if (error) {
    console.error(`[SyncService] Failed to log sync result for ${serviceName}:`, error);
  }
}

/**
 * Orchestrates the data synchronization for a specific sport.
 * @param {string} sport - The sport to sync (e.g., 'ufc', 'football').
 */
async function syncSportData(sport) {
  const startTime = Date.now();
  let recordsAdded = 0;
  let recordsUpdated = 0; // Placeholder for versioning logic

  try {
    console.log(`[SyncService] Starting data sync for ${sport}...`);

    let ingestionResult;

    switch (sport) {
      case 'ufc': {
        const upcomingEvents = await ufcApiClient.getUpcomingEvents();
        // In a real scenario, you'd fetch fighters, fights for events, etc.
        ingestionResult = await ingestUfcData(upcomingEvents?.data, []);
        // Example: upserting data
        // const { data, error } = await supabase.from('ufc_fighters').upsert(ingestionResult.normalizedFighters);
        recordsAdded = ingestionResult.normalizedFighters.length;
        break;
      }
      case 'football': {
        const upcomingMatches = await footballApiClient.getUpcomingMatches({ league: '39', season: '2023' });
        ingestionResult = await ingestFootballData(upcomingMatches?.data);
        recordsAdded = ingestionResult.normalizedMatches.length;
        break;
      }
      // Add cases for other sports
      default:
        throw new Error(`Unknown sport for sync: ${sport}`);
    }

    const duration = Date.now() - startTime;
    await logSyncResult(sport, 'success', `Sync completed successfully.`, {
      records_added: recordsAdded,
      records_updated: recordsUpdated,
      sync_duration_ms: duration,
    });
    console.log(`[SyncService] Sync for ${sport} completed in ${duration}ms.`);
    return { success: true, sport, recordsAdded };

  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(`[SyncService] Error during ${sport} sync:`, error);
    await logSyncResult(sport, 'error', error.message, { sync_duration_ms: duration });
    return { success: false, sport, error: error.message };
  }
}

/**
 * Main service to orchestrate all data ingestion and synchronization.
 */
export const syncService = {
  syncAll: async () => {
    console.log('[SyncService] Starting sync for all sports...');
    const results = await Promise.all([
      syncSportData('ufc'),
      syncSportData('football'),
      // Add other sports here
    ]);
    console.log('[SyncService] All syncs complete.');
    return results;
  },
  syncSport: syncSportData,
};