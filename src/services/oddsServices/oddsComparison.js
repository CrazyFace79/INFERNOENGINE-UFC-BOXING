/**
 * Compares odds from multiple sportsbooks to find the best line for each outcome.
 */
class OddsComparisonService {
  /**
   * Finds the best odds for each competitor from an aggregated list.
   * @param {Array<object>} aggregatedOdds - The output from OddsAggregator.getAggregatedOdds.
   * @returns {{ competitor_a: object, competitor_b: object }} An object containing the best odds for each side.
   */
  findBestLines(aggregatedOdds) {
    const bestLines = {
      competitor_a: { book: null, odds: -Infinity },
      competitor_b: { book: null, odds: -Infinity },
    };

    for (const data of aggregatedOdds) {
      if (data.odds.competitor_a > bestLines.competitor_a.odds) {
        bestLines.competitor_a = { book: data.sportsbook, odds: data.odds.competitor_a };
      }
      if (data.odds.competitor_b > bestLines.competitor_b.odds) {
        bestLines.competitor_b = { book: data.sportsbook, odds: data.odds.competitor_b };
      }
    }
    return bestLines;
  }
}

export const oddsComparisonService = new OddsComparisonService();