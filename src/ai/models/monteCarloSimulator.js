/**
 * Runs Monte Carlo simulations to determine a distribution of possible outcomes.
 */
class MonteCarloSimulator {
  /**
   * Simulates an event multiple times based on competitor stats.
   * @param {object} statsA - Stats for competitor A.
   * @param {object} statsB - Stats for competitor B.
   * @param {number} simulations - The number of simulations to run.
   * @returns {{a_wins: number, b_wins: number, win_prob_A: number}} Simulation results.
   */
  run(statsA, statsB, simulations = 10000) {
    let a_wins = 0;
    let b_wins = 0;

    // A simplified simulation model based on a single performance score
    const performanceScoreA = (statsA.win_rate || 0.5) + (statsA.striking_accuracy || 0.5) - (statsB.takedown_defense || 0.5);
    const performanceScoreB = (statsB.win_rate || 0.5) + (statsB.striking_accuracy || 0.5) - (statsA.takedown_defense || 0.5);

    for (let i = 0; i < simulations; i++) {
      // Add randomness to each simulation
      const simScoreA = performanceScoreA * (0.8 + Math.random() * 0.4); // +/- 20% variance
      const simScoreB = performanceScoreB * (0.8 + Math.random() * 0.4);

      if (simScoreA > simScoreB) {
        a_wins++;
      } else {
        b_wins++;
      }
    }

    return {
      a_wins,
      b_wins,
      win_prob_A: a_wins / simulations,
    };
  }
}

export const monteCarloSimulator = new MonteCarloSimulator();