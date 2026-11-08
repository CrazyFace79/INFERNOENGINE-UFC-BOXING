// @ts-ignore
import { createHash } from 'https://deno.land/std@0.108.0/hash/mod.ts';

/**
 * Creates a stable SHA-256 hash of an object's content.
 * @param obj - The object to hash.
 * @returns A SHA-256 hash string.
 */
export function createContentHash(obj: object): string {
  // Sort keys to ensure a consistent string representation
  const sortedObj = Object.keys(obj).sort().reduce((acc, key) => {
    acc[key] = obj[key];
    return acc;
  }, {} as any);
  
  const contentString = JSON.stringify(sortedObj);
  const hash = createHash('sha256');
  hash.update(contentString);
  return hash.toString();
}

/**
 * Compares incoming records with existing records in the DB
 * to find which are new and which have been updated.
 * @param supabase - The Supabase admin client.
 * @param records - The array of normalized records.
 * @param tableName - The name of the table to check against.
 * @returns An object containing new and updated records.
 */
export async function getChangedRecords(supabase: any, records: any[], tableName: string) {
  if (records.length === 0) {
    return { newRecords: [], updatedRecords: [] };
  }

  const primaryKey = `api_${tableName.slice(0, -1)}_id`; // e.g., api_ufc_event_id
  const apiIds = records.map(r => r[primaryKey]).filter(Boolean);

  if (apiIds.length === 0) {
    throw new Error(`No primary key found (${primaryKey}) in the provided records for table ${tableName}.`);
  }

  // Fetch existing records from Supabase that match the incoming IDs
  const { data: existingRecords, error } = await supabase
    .from(tableName)
    .select(`${primaryKey}, content_hash`)
    .in(primaryKey, apiIds);

  if (error) {
    console.error(`Error fetching existing records from ${tableName}:`, error);
    throw error;
  }

  const existingRecordMap = new Map(existingRecords.map(r => [r[primaryKey], r.content_hash]));
  
  const newRecords: any[] = [];
  const updatedRecords: any[] = [];

  for (const record of records) {
    const apiId = record[primaryKey];
    const existingHash = existingRecordMap.get(apiId);

    if (!existingHash) {
      // Record does not exist in DB, it's new
      newRecords.push(record);
    } else if (existingHash !== record.content_hash) {
      // Record exists, but content has changed
      updatedRecords.push(record);
    }
    // If it exists and hash is the same, do nothing.
  }
  
  return { newRecords, updatedRecords };
}