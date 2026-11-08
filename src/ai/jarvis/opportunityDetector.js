/**
 * Detects if a given event analysis constitutes a betting opportunity based on user settings.
 */
class OpportunityDetector {
  /**
   * Analyzes a single event to see if it's a +EV opportunity.
   * @param {object} event - The event data.
   * @param {object} analysis - The full analysis object from the model ensemble.
   * @param {object} userSettings - The user's settings (min_edge, max_risk).
   * @returns {object|null} An opportunity object if found, otherwise null.
   */
  detect(event, analysis, userSettings) {
    const { expectedValue, valueOpportunity, riskProfile } = analysis;
    const { min_edge, max_risk } = userSettings;

    const isValueA = valueOpportunity.value_on_A > min_edge;
    const isValueB = valueOpportunity.value_on_B > min_edge;
    const isEVA = expectedValue.a > 0;
    const isEVB = expectedValue.b > 0;

    let isOpportunity = false;
    let pick = null;
    
    if(isValueA && isEVA) {
        isOpportunity = true;
        pick = 'A';
    } else if (isValueB && isEVB) {
        isOpportunity = true;
        pick = 'B';
    }

    if (!isOpportunity) {
      return null;
    }
    
    // Risk check
    const riskScore = riskProfile.overallRisk === 'High' ? 1.0 : (riskProfile.overallRisk === 'Medium' ? 0.5 : 0.0);
    if(riskScore > max_risk) {
        return null;
    }

    return {
      event,
      analysis,
      pick, // 'A' or 'B'
    };
  }
}

export const opportunityDetector = new OpportunityDetector();