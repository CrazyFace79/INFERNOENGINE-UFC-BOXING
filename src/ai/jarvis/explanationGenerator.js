/**
 * Generates a human-readable explanation for a betting recommendation.
 */
class ExplanationGenerator {
  /**
   * Creates a detailed narrative for a given opportunity.
   * @param {object} opportunity - The full opportunity object.
   * @returns {string} A detailed, human-readable explanation.
   */
  generate(opportunity) {
    const { event, analysis, verdict, recommendation } = opportunity;
    const { finalProbabilities, expectedValue, valueOpportunity, riskProfile } = analysis;

    const pick = recommendation.pick;
    const isPickA = pick === event.competitors.a.name;
    const modelProb = isPickA ? finalProbabilities.a : finalProbabilities.b;
    const ev = isPickA ? expectedValue.a : expectedValue.b;
    const value = isPickA ? valueOpportunity.value_on_A : valueOpportunity.value_on_B;

    let narrative = `**Verdict: ${verdict} on ${pick}**\n\n`;
    narrative += `The model has identified a potential value opportunity in the ${event.sport.toUpperCase()} match between **${event.competitors.a.name}** and **${event.competitors.b.name}**.\n\n`;
    narrative += `**1. Probability Analysis:**\nOur statistical model calculates a **${(modelProb * 100).toFixed(1)}%** win probability for **${pick}**. `;
    narrative += `This is based on factors like recent form, historical performance metrics, and stylistic matchups.\n\n`;
    
    narrative += `**2. Market Value:**\nThe current market odds imply a probability of only **${((modelProb - value) * 100).toFixed(1)}%**. The discrepancy of **${(value * 100).toFixed(1)} percentage points** represents the core of this value bet.\n\n`;

    narrative += `**3. Expected Value (EV):**\nThis translates to a positive Expected Value of **+${(ev * 100).toFixed(1)}%**. This means for every $100 wagered, the statistically expected return is $${(ev * 100).toFixed(2)} in profit over the long term.\n\n`;

    narrative += `**4. Risk Assessment:**\nThe risk for this bet is assessed as **${riskProfile.overallRisk}**. ${riskProfile.factors.length > 0 ? 'Factors considered: ' + riskProfile.factors.join(' ') : 'No significant risk factors were flagged.'}\n\n`;
    
    narrative += `**Conclusion:**\nGiven the significant edge in probability versus the market odds and a positive expected value, the system recommends a **${verdict}**. The suggested stake of **$${recommendation.stake}** is calculated to optimize growth while managing risk according to your bankroll settings.`;

    return narrative;
  }
}

export const explanationGenerator = new ExplanationGenerator();