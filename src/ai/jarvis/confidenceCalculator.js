/**
 * Calculates a final confidence level for a betting opportunity.
 */
class ConfidenceCalculator {
  /**
   * Combines various factors into a single confidence score.
   * @param {object} analysis - The full analysis object from the model ensemble.
   * @returns {number} A confidence score from 0 to 100.
   */
  calculate(analysis) {
    const { finalProbabilities, expectedValue, valueOpportunity, riskProfile, lineMovement } = analysis;

    // Start with the model's raw probability edge
    let confidence = valueOpportunity.value_on_A > 0 ? valueOpportunity.value_on_A : valueOpportunity.value_on_B;
    confidence = Math.abs(confidence) * 500; // Scale edge to be a major factor

    // Add points for positive EV
    const positiveEV = expectedValue.a > 0 ? expectedValue.a : expectedValue.b;
    confidence += positiveEV * 50;

    // Subtract points for risk
    const riskFactor = riskProfile.overallRisk === 'High' ? 0.5 : (riskProfile.overallRisk === 'Medium' ? 0.8 : 1.0);
    confidence *= riskFactor;

    // Adjust for line movement (if the line is moving with our bet, be more confident)
    const movement = valueOpportunity.value_on_A > 0 ? lineMovement.movement_A : lineMovement.movement_B;
    if (movement < -5) { // Odds are getting better (e.g., -110 to -105, or +100 to +110)
        confidence += 5;
    }
    if (movement > 5) { // Odds are getting worse, steam is against us
        confidence -= 5;
    }

    // Clamp the final score between 0 and 100
    return Math.max(0, Math.min(100, Math.round(confidence)));
  }
}

export const confidenceCalculator = new ConfidenceCalculator();