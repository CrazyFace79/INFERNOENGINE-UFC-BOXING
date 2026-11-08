import ufcFighters from '@/mock/ufc_fighters.json';
import footballTeams from '@/mock/football_teams.json';
import nbaPlayers from '@/mock/nba_players.json';

// This module simulates querying various fallback data sources.
// In a real application, these would be calls to different APIs, databases, or cached files.

const sources = {
  ufc: {
    fighter: {
      jsonBackup: ufcFighters,
    }
  },
  football: {
    team: {
      jsonBackup: footballTeams,
    }
  },
  nba: {
    player: {
      jsonBackup: nbaPlayers,
    }
  },
  // Add other sports here
};

/**
 * Queries fallback sources to find missing data for an entity.
 * @param {string} entityName - The name of the entity to find.
 * @param {string} entityType - The type of entity ('fighter', 'team', 'player').
 * @param {string} sport - The sport context.
 * @returns {{data: object|null, source: string|null}} The found data and the name of the source.
 */
export const queryFallbackSources = (entityName, entityType, sport) => {
  const sportSources = sources[sport];
  if (!sportSources || !sportSources[entityType]) {
    return { data: null, source: null };
  }

  // 1. Try JSON backup
  const jsonBackup = sportSources[entityType].jsonBackup;
  if (jsonBackup) {
    const found = jsonBackup.find(e => e.name.toLowerCase() === entityName.toLowerCase());
    if (found) {
      return { data: found, source: 'jsonBackup' };
    }
  }

  // 2. Add other sources here (e.g., historical DB, alternative API)
  // const historicalData = queryHistoricalDB(entityName, entityType);
  // if (historicalData) return { data: historicalData, source: 'historicalDB' };

  return { data: null, source: null };
};