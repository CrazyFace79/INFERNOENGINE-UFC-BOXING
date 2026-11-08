import { normalizeRecord } from './dataNormalization';
import { deduplicateRecords } from './dataDeduplication';

/**
 * Ingests and normalizes NBA data.
 * @param {Array<object>} rawGames - Raw game data from the API.
 * @returns {Promise<{normalizedGames: Array<object>}>}
 */
export async function ingestNbaData(rawGames) {
  if (!rawGames || rawGames.length === 0) {
    return { normalizedGames: [] };
  }

  const normalizedGames = rawGames.map(game =>
    normalizeRecord(game, 'nba_game')
  );

  const uniqueGames = await deduplicateRecords(normalizedGames, 'nba_games', 'api_game_id');

  return { normalizedGames: uniqueGames };
}