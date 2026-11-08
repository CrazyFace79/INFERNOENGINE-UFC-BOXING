import { normalizeRecord } from './dataNormalization';
import { deduplicateRecords } from './dataDeduplication';

/**
 * Ingests and normalizes football data.
 * @param {Array<object>} rawMatches - Raw match data from the API.
 * @returns {Promise<{normalizedMatches: Array<object>}>}
 */
export async function ingestFootballData(rawMatches) {
  if (!rawMatches || rawMatches.length === 0) {
    return { normalizedMatches: [] };
  }

  const normalizedMatches = rawMatches.map(match =>
    normalizeRecord(match, 'football_match')
  );

  const uniqueMatches = await deduplicateRecords(normalizedMatches, 'football_matches', 'api_fixture_id');

  return { normalizedMatches: uniqueMatches };
}