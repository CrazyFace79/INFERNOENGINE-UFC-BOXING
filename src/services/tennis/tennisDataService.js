import { supabase } from '@/lib/customSupabaseClient';

/**
 * Fetches Tennis data from an external API (stub).
 * @param {string} endpoint - The API endpoint to fetch.
 * @returns {Promise<any>} The fetched data.
 */
const fetchFromApi = async (endpoint) => {
  console.log(`Fetching from Tennis API: ${endpoint} (stub)`);
  return Promise.resolve([]);
};

/**
 * Caches Tennis data into Supabase (stub).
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

export const tennisDataService = {
  fetchFromApi,
  cacheToSupabase,
};