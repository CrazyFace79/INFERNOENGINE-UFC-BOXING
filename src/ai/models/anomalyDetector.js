/**
 * Detects anomalies or outliers in the data that could compromise model accuracy.
 */
class AnomalyDetector {
  /**
   * Scans event data for unusual values.
   * @param {object} eventData - Comprehensive data for the event.
   * @returns {Array<string>} A list of detected anomalies.
   */
  detect(eventData) {
    const anomalies = [];
    const { competitorA, competitorB, marketOdds } = eventData;

    // Check for extreme odds
    if (marketOdds.a > 500 || marketOdds.b > 500 || marketOdds.a < -500 || marketOdds.b < -500) {
      anomalies.push(`Extreme market odds detected: ${marketOdds.a} / ${marketOdds.b}`);
    }

    // Check for large age discrepancies (e.g., in combat sports)
    if (competitorA.stats.age && competitorB.stats.age && Math.abs(competitorA.stats.age - competitorB.stats.age) > 15) {
      anomalies.push('Large age discrepancy between competitors.');
    }
    
    // Check for missing critical stats
    if (!competitorA.stats.win_rate || !competitorB.stats.win_rate) {
        anomalies.push('Missing critical win_rate statistic for one or both competitors.');
    }

    return anomalies;
  }
}

export const anomalyDetector = new AnomalyDetector();