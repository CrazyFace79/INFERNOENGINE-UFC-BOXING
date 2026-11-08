import { normalizeRecord } from './dataNormalization';
import { deduplicateRecords } from './dataDeduplication';

/**
 * Ingests and normalizes K1/Kickboxing data.
 * @param {Array<object>} rawFights - Raw fight data from the API.
 * @returns {Promise<{normalizedFights: Array<object>}>}
 */
export async function ingestK1Data(rawFights) {
  if (!rawFights || rawFights.length === 0) {
    return { normalizedFights: [] };
  }

  const normalizedFights = rawFights.map(fight =>
    normalizeRecord(fight, 'k1_fight')
  );

  const uniqueFights = await deduplicateRecords(normalizedFights, 'k1_fights', 'api_fight_id');

  return { normalizedFights: uniqueFights };
}