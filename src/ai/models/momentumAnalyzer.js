/**
 * Analyzes competitor momentum based on recent performance and qualitative factors.
 */
class MomentumAnalyzer {
  /**
   * Calculates a momentum score for each competitor.
   * @param {object} eventData - Comprehensive data including recent results and news.
   * @returns {{a: number, b: number}} A momentum score for each competitor (e.g., from -1 to 1).
   */
  analyze(eventData) {
    const { competitorA, competitorB } = eventData;

    const calculateMomentum = (form, recentNews) => {
        let score = 0;
        // 1. Analyze win/loss streak from form
        if (form && form.length > 0) {
            if (form[0] === 'W' && form[1] === 'W') score += 0.3; // On a winning streak
            if (form[0] === 'L') score -= 0.2; // Lost last time out
        }
        
        // 2. Placeholder for news impact
        if (recentNews?.sentiment === 'positive') score += 0.1;
        if (recentNews?.sentiment === 'negative') score -= 0.1;

        return Math.max(-1, Math.min(1, score));
    }
    
    return {
      a: calculateMomentum(competitorA.form, competitorA.recentNews),
      b: calculateMomentum(competitorB.form, competitorB.recentNews),
    };
  }
}

export const momentumAnalyzer = new MomentumAnalyzer();