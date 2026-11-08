import { supabase } from '@/lib/customSupabaseClient';

/**
 * Fetches F1 data from an external API (stub).
 * @param {string} endpoint - The API endpoint to fetch.
 * @returns {Promise<any>} The fetched data.
 */
const fetchFromApi = async (endpoint) => {
  console.log(`Fetching from F1 API: ${endpoint} (stub)`);
  return Promise.resolve([]);
};

/**
 * Caches F1 data into Supabase (stub).
 * @param {string} tableName - The name of the table to cache data into.
 * @param {Array<object>} data - The data to be cached.
 * @returns {Promise<void>}
 */
const cacheToSupabase = async (tableName, data) => {
  console.log(`Caching data to Supabase table: ${tableName} (stub)`);
  const { error } = await supabase.from(tableName).upsert(data, { onConflict: 'id' });
  if (error) {
    console.error(`Error caching to ${tableName}:`, error);
  }
};

export const f1DataService = {
  fetchFromApi,
  cacheToSupabase,
};