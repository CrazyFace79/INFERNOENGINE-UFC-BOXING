/**
 * Assesses the overall risk of a prediction.
 */
class RiskAssessment {
  /**
   * Calculates a risk profile for a given event.
   * @param {object} eventData - Comprehensive data for the event.
   * @returns {{overallRisk: string, factors: Array<string>, a_factor: number, b_factor: number}} A risk assessment object.
   */
  assess(eventData) {
    const { competitorA, competitorB } = eventData;
    const factors = [];
    let risk_score_a = 0;
    let risk_score_b = 0;

    // Factor: High variance styles (e.g., knockout artists)
    if (competitorA.style === 'KO_ARTIST') {
      factors.push('Competitor A has a high-variance style.');
      risk_score_a += 0.2;
    }
    if (competitorB.style === 'KO_ARTIST') {
       factors.push('Competitor B has a high-variance style.');
       risk_score_b += 0.2;
    }

    // Factor: Recent bad form
    if (competitorA.form && competitorA.form[0] === 'L') {
        factors.push('Competitor A is coming off a loss.');
        risk_score_a += 0.1;
    }
    if (competitorB.form && competitorB.form[0] === 'L') {
        factors.push('Competitor B is coming off a loss.');
        risk_score_b += 0.1;
    }
    
    // Factor: Injuries
    if (competitorA.injuries?.length > 0) {
        factors.push('Competitor A has recent injury concerns.');
        risk_score_a += 0.3;
    }

    const overallScore = Math.max(risk_score_a, risk_score_b);
    let overallRisk = "Low";
    if (overallScore > 0.4) overallRisk = "High";
    else if (overallScore > 0.2) overallRisk = "Medium";

    return { overallRisk, factors, a_factor: risk_score_a, b_factor: risk_score_b };
  }
}

export const riskAssessment = new RiskAssessment();