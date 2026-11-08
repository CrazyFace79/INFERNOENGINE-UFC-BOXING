/**
 * Calculates win probabilities based on competitor statistics.
 */
class ProbabilityCalculator {
  /**
   * A simplified logistic regression-style model.
   * Weights would be trained from historical data.
   * @param {object} stats - The competitor's stats object.
   * @returns {number} A raw performance score.
   */
  _calculateScore(stats) {
    const weights = {
      striking_accuracy: 1.5,
      takedown_defense: 1.2,
      win_rate: 2.0,
      recent_form_score: 0.8,
    };

    let score = 0;
    score += (stats.striking_accuracy || 0.5) * weights.striking_accuracy;
    score += (stats.takedown_defense || 0.5) * weights.takedown_defense;
    score += (stats.win_rate || 0.5) * weights.win_rate;
    // Assume form is a pre-calculated score from -1 to 1.
    score += ((stats.recent_form_score || 0) * 0.5 + 0.5) * weights.recent_form_score;

    return score;
  }

  /**
   * Calculates the win probability for competitor A against competitor B.
   * @param {object} statsA - Stats for competitor A.
   * @param {object} statsB - Stats for competitor B.
   * @returns {{a: number, b: number}} An object with win probabilities for A and B.
   */
  calculateWinProbability(statsA, statsB) {
    const scoreA = this._calculateScore(statsA);
    const scoreB = this._calculateScore(statsB);

    const totalScore = scoreA + scoreB;
    if (totalScore === 0) return { a: 0.5, b: 0.5 }; // Avoid division by zero

    const probA = scoreA / totalScore;
    const probB = 1 - probA;

    return { a: probA, b: probB };
  }
}

export const probabilityCalculator = new ProbabilityCalculator();