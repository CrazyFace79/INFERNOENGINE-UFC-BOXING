/**
 * Creates a configured API client for making requests.
 * @param host - The API host (e.g., 'ufc-data-api.p.rapidapi.com').
 * @param apiKey - The API key for the 'X-RapidAPI-Key' header.
 * @returns An object with a 'get' method for making API calls.
 */
export function createApiClient(host: string, apiKey: string) {
  if (!apiKey) {
    throw new Error(`API key for ${host} is missing. Check Supabase secrets.`);
  }

  const headers = {
    'X-RapidAPI-Key': apiKey,
    'X-RapidAPI-Host': host,
  };

  /**
   * Performs a GET request to the specified URL.
   * @param url - The full URL to fetch.
   * @returns The JSON response from the API.
   */
  const get = async (url: string) => {
    const response = await fetch(url, { headers });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`API request failed with status ${response.status}: ${errorBody}`);
    }
    
    return response.json();
  };

  return { get };
}