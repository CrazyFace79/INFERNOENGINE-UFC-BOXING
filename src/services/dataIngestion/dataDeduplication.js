import { supabase } from '@/lib/customSupabaseClient';

/**
 * Removes records that already exist in the database.
 * @param {Array<object>} records - The records to check.
 * @param {string} tableName - The Supabase table to check against.
 * @param {string} uniqueKey - The key in the records object that serves as a unique identifier (e.g., 'api_event_id').
 * @returns {Promise<Array<object>>} The filtered array of new records.
 */
export async function deduplicateRecords(records, tableName, uniqueKey) {
  if (!records || records.length === 0) {
    return [];
  }

  const existingIds = new Set();
  const recordIds = records.map(r => r[uniqueKey]).filter(Boolean);

  if (recordIds.length === 0) {
    return records; // No unique keys to check
  }

  // Fetch existing records from Supabase
  const { data, error } = await supabase
    .from(tableName)
    .select(uniqueKey)
    .in(uniqueKey, recordIds);

  if (error) {
    console.error(`[Deduplication] Error fetching existing records from ${tableName}:`, error);
    // Fail safe: assume all records are new to avoid data loss, but log the error.
    return records;
  }

  if (data) {
    data.forEach(item => existingIds.add(item[uniqueKey]));
  }

  // Filter out records that already exist
  const newRecords = records.filter(record => !existingIds.has(record[uniqueKey]));

  console.log(`[Deduplication] Found ${records.length} records, ${newRecords.length} are new for table ${tableName}.`);

  return newRecords;
}