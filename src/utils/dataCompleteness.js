/**
 * @fileoverview Utility functions for data completeness calculations.
 */

const schemas = {
  fighter: ['name', 'winRate', 'strikeAccuracy', 'takedownAccuracy', 'knockoutPower', 'defense', 'recentForm'],
  team: ['name', 'winRate', 'offensiveRating', 'defensiveRating', 'recentForm', 'h2hWins'],
  match: ['id', 'name', 'date', 'competitor_a', 'competitor_b', 'odds'],
};

/**
 * Gets the list of required fields for a given entity type.
 * @param {string} entityType - The type of entity ('fighter', 'team', 'match').
 * @returns {Array<string>} A list of required field names.
 */
export const getRequiredFields = (entityType) => {
  return schemas[entityType] || [];
};