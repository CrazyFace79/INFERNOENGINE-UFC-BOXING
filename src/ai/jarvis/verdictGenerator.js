import { confidenceCalculator } from './confidenceCalculator';

/**
 * Generates a simple BET / NO BET verdict.
 */
class VerdictGenerator {
  /**
   * Makes a final BET or NO BET decision.
   * @param {object} opportunity - The opportunity object.
   * @param {object} recommendation - The recommendation object from the engine.
   * @returns {{verdict: string, confidence: number}} The final verdict and confidence score.
   */
  generate(opportunity, recommendation) {
    let verdict = 'NO BET';
    const confidence = confidenceCalculator.calculate(opportunity.analysis);

    // If a recommendation was generated (meaning stake > 0) and confidence is above a threshold.
    if (recommendation && recommendation.stake > 0 && confidence > 50) {
      verdict = 'BET';
    }

    return { verdict, confidence };
  }
}

export const verdictGenerator = new VerdictGenerator();