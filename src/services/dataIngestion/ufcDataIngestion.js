import { normalizeRecord } from './dataNormalization';
import { deduplicateRecords } from './dataDeduplication';

/**
 * Ingests and normalizes UFC data.
 * @param {Array<object>} rawFighters - Raw fighter data from the API.
 * @param {Array<object>} rawFights - Raw fight data from the API.
 * @returns {Promise<{normalizedFighters: Array<object>, normalizedFights: Array<object>}>}
 */
export async function ingestUfcData(rawFighters, rawFights) {
  const normalizedFighters = (rawFighters || []).map(fighter =>
    normalizeRecord(fighter, 'ufc_fighter')
  );

  const normalizedFights = (rawFights || []).map(fight =>
    normalizeRecord(fight, 'ufc_fight')
  );

  // Deduplicate records before returning
  const uniqueFighters = await deduplicateRecords(normalizedFighters, 'ufc_fighters', 'api_fighter_id');
  const uniqueFights = await deduplicateRecords(normalizedFights, 'ufc_fights', 'api_fight_id');

  return {
    normalizedFighters: uniqueFighters,
    normalizedFights: uniqueFights,
  };
}