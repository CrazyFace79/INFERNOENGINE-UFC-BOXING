/**
 * Aggregates odds from multiple sources to find the best available odds and detect arbitrage opportunities.
 * This is a STUB. A real implementation would fetch data from multiple APIs.
 *
 * @param {Array<{bookmaker: string, oddsA: number, oddsB: number}>} allOdds - An array of odds from different bookmakers.
 * @returns {{bestOddsA: {bookmaker: string, odds: number}, bestOddsB: {bookmaker: string, odds: number}, arbitrage: {isArbitrage: boolean, profitMargin: number}}}
 */
export const aggregateOdds = (allOdds) => {
  if (!allOdds || allOdds.length === 0) {
    return {
      bestOddsA: { bookmaker: 'N/A', odds: 1.0 },
      bestOddsB: { bookmaker: 'N/A', odds: 1.0 },
      arbitrage: { isArbitrage: false, profitMargin: 0 },
    };
  }

  // Find best odds for each outcome
  const bestOddsA = allOdds.reduce((best, current) => current.oddsA > best.oddsA ? current : best);
  const bestOddsB = allOdds.reduce((best, current) => current.oddsB > best.oddsB ? current : best);

  // Check for arbitrage
  const impliedProbA = 1 / bestOddsA.oddsA;
  const impliedProbB = 1 / bestOddsB.oddsB;
  const totalImpliedProb = impliedProbA + impliedProbB;
  const isArbitrage = totalImpliedProb < 1;
  const profitMargin = isArbitrage ? (1 - totalImpliedProb) * 100 : 0;

  return {
    bestOddsA: { bookmaker: bestOddsA.bookmaker, odds: bestOddsA.oddsA },
    bestOddsB: { bookmaker: bestOddsB.bookmaker, odds: bestOddsB.oddsB },
    arbitrage: { isArbitrage, profitMargin },
  };
};