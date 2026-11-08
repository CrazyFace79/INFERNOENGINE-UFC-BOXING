/**
 * JSDoc type definitions for clarity.
 * @typedef {import('../types/index.js').FootballTeam} FootballTeam
 */

/**
 * Calculates a strength score for a football team.
 * This is a simplified model. A real one would use ELO, xG, etc.
 * @param {FootballTeam} team - The team's statistics.
 * @returns {number} A strength score.
 */
export const calculateTeamStrength = (team) => {
  const weights = {
    winRate: 0.4,
    offensiveRating: 0.3,
    defensiveRating: 0.3,
  };

  // Defensive rating is inverted: lower is better. We'll normalize it.
  // Assuming ratings are around 100, let's say a good defense is 90 and bad is 130.
  // We can model this as (150 - rating) to invert its effect.
  const normalizedDefense = 150 - (team.defensiveRating || 120);

  const score =
    (team.winRate / 100) * weights.winRate +
    ((team.offensiveRating || 100) / 150) * weights.offensiveRating + // Normalize against a hypothetical max
    (normalizedDefense / 150) * weights.defensiveRating;
  
  return score * 100; // Return a score out of 100
};