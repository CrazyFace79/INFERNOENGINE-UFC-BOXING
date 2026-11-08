import { normalizeRecord } from './dataNormalization';
import { deduplicateRecords } from './dataDeduplication';

/**
 * Ingests and normalizes boxing data.
 * @param {Array<object>} rawFights - Raw fight data from the API.
 * @returns {Promise<{normalizedFights: Array<object>}>}
 */
export async function ingestBoxingData(rawFights) {
  if (!rawFights || rawFights.length === 0) {
    return { normalizedFights: [] };
  }

  const normalizedFights = rawFights.map(fight =>
    normalizeRecord(fight, 'boxing_fight')
  );

  // Boxing data might need specific deduplication logic
  const uniqueFights = await deduplicateRecords(normalizedFights, 'boxing_fights', 'api_fight_id');

  return { normalizedFights: uniqueFights };
}