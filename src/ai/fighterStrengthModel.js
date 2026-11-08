/**
 * JSDoc type definitions for clarity.
 * @typedef {import('../types/index.js').Fighter} Fighter
 */

/**
 * Calculates a strength score for a fighter.
 * This is a simplified model.
 * @param {Fighter} fighter - The fighter's statistics.
 * @returns {number} A strength score.
 */
export const calculateFighterStrength = (fighter) => {
  const weights = {
    winRate: 0.3,
    knockoutPower: 0.25,
    strikeAccuracy: 0.15,
    takedownDefense: 0.2,
    takedownAccuracy: 0.1,
  };

  const score =
    (fighter.winRate / 100) * weights.winRate +
    (fighter.knockoutPower / 100) * weights.knockoutPower +
    (fighter.strikeAccuracy / 100) * weights.strikeAccuracy +
    (fighter.defense / 100) * weights.takedownDefense + // Assuming 'defense' from mock is takedown defense
    (fighter.takedownAccuracy / 100) * weights.takedownAccuracy;
    
  return score * 100; // Return a score out of 100
};