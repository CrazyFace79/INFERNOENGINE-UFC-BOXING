/**
 * Runs a simplified Monte Carlo simulation for a match outcome.
 * This is a STUB. A real simulation would be computationally intensive and
 * require more detailed statistical models for each action in a game.
 *
 * @param {Function} singleSimulation - A function that runs a single simulation and returns a result (e.g., 'fighter1_wins', 'fighter2_wins').
 * @param {number} numSimulations - The number of simulations to run.
 * @returns {{fighter1Wins: number, fighter2Wins: number, fighter1WinPercentage: number, fighter2WinPercentage: number}} The aggregated results.
 */
export const runMonteCarlo = (singleSimulation, numSimulations = 10000) => {
  let fighter1Wins = 0;
  let fighter2Wins = 0;

  for (let i = 0; i < numSimulations; i++) {
    const result = singleSimulation();
    if (result === 'fighter1_wins') {
      fighter1Wins++;
    } else {
      fighter2Wins++;
    }
  }

  return {
    fighter1Wins,
    fighter2Wins,
    fighter1WinPercentage: (fighter1Wins / numSimulations) * 100,
    fighter2WinPercentage: (fighter2Wins / numSimulations) * 100,
  };
};

/**
 * A simple simulation function for a single fight based on probability.
 * @param {number} probFighter1 - The win probability of fighter 1.
 * @returns {string} The simulated winner.
 */
export const simulateFight = (probFighter1) => {
  return Math.random() < probFighter1 ? 'fighter1_wins' : 'fighter2_wins';
};