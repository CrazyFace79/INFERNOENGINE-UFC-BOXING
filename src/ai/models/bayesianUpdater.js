/**
 * Updates prior probabilities with new information (evidence) using Bayesian principles.
 */
class BayesianUpdater {
  /**
   * Adjusts probabilities based on a new piece of information.
   * @param {{a: number, b: number}} priorProbs - The initial win probabilities for competitors A and B.
   * @param {{competitorA: number, competitorB: number}} impact - The impact score of the new info. Positive favors the competitor.
   * @returns {{a: number, b: number}} The updated (posterior) probabilities.
   */
  update(priorProbs, impact) {
    // This is a simplified heuristic, not a true Bayesian update.
    // A true implementation would require calculating P(E|H) - probability of evidence given hypothesis.
    let posteriorA = priorProbs.a + impact.competitorA * 0.05; // Apply a 5% max shift per update
    let posteriorB = priorProbs.b + impact.competitorB * 0.05;

    // Renormalize probabilities to ensure they sum to 1
    const total = posteriorA + posteriorB;
    posteriorA = Math.max(0.01, Math.min(0.99, posteriorA / total));
    posteriorB = 1 - posteriorA;

    return { a: posteriorA, b: posteriorB };
  }
}

export const bayesianUpdater = new BayesianUpdater();