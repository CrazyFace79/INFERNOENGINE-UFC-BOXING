/**
 * Calculates the potential impact of injuries on a competitor's performance.
 */
class InjuryImpactCalculator {
  /**
   * Assesses the impact of a list of injuries.
   * @param {Array<object>} injuries - A list of injury objects, e.g., [{part: 'knee', severity: 'high'}].
   * @returns {number} A score from 0 (no impact) to 1 (career-ending).
   */
  calculate(injuries) {
    if (!injuries || injuries.length === 0) {
      return 0;
    }

    const severityMap = { low: 0.1, medium: 0.3, high: 0.6 };
    let totalImpact = 0;

    injuries.forEach(injury => {
      totalImpact += severityMap[injury.severity] || 0;
    });

    // Cap the impact at 1
    return Math.min(1, totalImpact);
  }
}

export const injuryImpactCalculator = new InjuryImpactCalculator();