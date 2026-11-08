import { supabase } from '@/lib/customSupabaseClient';

/**
 * Fetches UFC data from an external API (stub).
 * @param {string} endpoint - The API endpoint to fetch.
 * @returns {Promise<any>} The fetched data.
 */
const fetchFromApi = async (endpoint) => {
  console.log(`Fetching from UFC API: ${endpoint} (stub)`);
  // In a real implementation, you would use fetch() with an API key.
  return Promise.resolve([]);
};

/**
 * Caches UFC data into Supabase (stub).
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

export const ufcDataService = {
  fetchFromApi,
  cacheToSupabase,
};