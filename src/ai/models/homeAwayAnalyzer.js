/**
 * Analyzes the impact of home vs. away advantage.
 */
class HomeAwayAnalyzer {
  /**
   * Calculates the home/away advantage factor.
   * @param {string} sport - The sport (e.g., 'football', 'nba').
   * @param {string} venue - The location of the event.
   * @param {object} competitorA - Data for competitor A.
   * @param {object} competitorB - Data for competitor B.
   * @returns {{factor: number, narrative: string}} An adjustment factor. +ve favors A, -ve favors B.
   */
  analyze(sport, venue, competitorA, competitorB) {
    let factor = 0;
    let narrative = "Neutral venue.";

    // These factors would be derived from historical data
    const sportFactors = {
      football: 0.03, // ~3% probability shift
      nba: 0.04,
      ufc: 0.01, // Less significant unless in home country
    };

    const homeAdvantage = sportFactors[sport] || 0;

    if (competitorA.home_venue === venue) {
      factor = homeAdvantage;
      narrative = `${competitorA.name} has home advantage.`;
    } else if (competitorB.home_venue === venue) {
      factor = -homeAdvantage;
      narrative = `${competitorB.name} has home advantage.`;
    }

    return { factor, narrative };
  }
}

export const homeAwayAnalyzer = new HomeAwayAnalyzer();