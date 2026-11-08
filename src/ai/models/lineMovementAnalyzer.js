/**
 * Analyzes odds changes over time to detect patterns.
 */
class LineMovementAnalyzer {
  /**
   * Analyzes historical odds for an event.
   * @param {Array<object>} oddsHistory - An array of {odds, timestamp} objects.
   * @returns {{movement_A: number, movement_B: number, narrative: string}}
   */
  analyze(oddsHistory) {
    if (!oddsHistory || oddsHistory.length < 2) {
      return { movement_A: 0, movement_B: 0, narrative: "Not enough data for line movement analysis." };
    }

    const startOdds = oddsHistory[0].odds;
    const endOdds = oddsHistory[oddsHistory.length - 1].odds;

    const movement_A = endOdds.a - startOdds.a;
    const movement_B = endOdds.b - startOdds.b;

    let narrative = "Line has been stable.";
    if (Math.abs(movement_A) > 10) { // Significant move is > 10 points
        narrative = `Significant line movement detected. Odds on Competitor A moved by ${movement_A} points.`;
    }

    return { movement_A, movement_B, narrative };
  }
}

export const lineMovementAnalyzer = new LineMovementAnalyzer();