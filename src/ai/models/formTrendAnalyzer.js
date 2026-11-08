/**
 * Analyzes performance trends from recent historical data.
 */
class FormTrendAnalyzer {
  /**
   * Analyzes the recent form of competitors.
   * @param {object} eventData - Comprehensive event data.
   * @returns {{a_trend: number, b_trend: number}} A score from -1 (bad trend) to 1 (good trend).
   */
  analyze(eventData) {
    const { competitorA, competitorB } = eventData;

    const calculateTrend = (form) => {
        if(!form || form.length === 0) return 0;
        // Simple weighted average: more recent results matter more.
        let score = 0;
        let totalWeight = 0;
        form.forEach((result, index) => {
            const weight = index + 1;
            score += (result === 'W' ? 1 : -1) * weight;
            totalWeight += weight;
        });
        return totalWeight > 0 ? score / totalWeight : 0;
    }

    return {
      a_trend: calculateTrend(competitorA.form),
      b_trend: calculateTrend(competitorB.form),
    };
  }
}

export const formTrendAnalyzer = new FormTrendAnalyzer();