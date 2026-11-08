import { normalizeRecord } from './dataNormalization';
import { deduplicateRecords } from './dataDeduplication';

/**
 * Ingests and normalizes tennis data.
 * @param {Array<object>} rawMatches - Raw match data from the API.
 * @returns {Promise<{normalizedMatches: Array<object>}>}
 */
export async function ingestTennisData(rawMatches) {
  if (!rawMatches || rawMatches.length === 0) {
    return { normalizedMatches: [] };
  }

  const normalizedMatches = rawMatches.map(match =>
    normalizeRecord(match, 'tennis_match')
  );

  const uniqueMatches = await deduplicateRecords(normalizedMatches, 'tennis_matches', 'api_match_id');

  return { normalizedMatches: uniqueMatches };
}