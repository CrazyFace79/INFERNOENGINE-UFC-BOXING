/**
 * Analyzes the direct head-to-head record between two competitors.
 */
class HeadToHeadAnalyzer {
  /**
   * Analyzes the H2H record.
   * @param {object} h2hRecord - Object like { wins_a: 2, wins_b: 1, draws: 0 }.
   * @returns {{factor: number, narrative: string}} An adjustment factor and a descriptive narrative.
   */
  analyze(h2hRecord) {
    if (!h2hRecord || (h2hRecord.wins_a === 0 && h2hRecord.wins_b === 0)) {
      return { factor: 0, narrative: "No prior head-to-head record." };
    }

    const totalFights = h2hRecord.wins_a + h2hRecord.wins_b + h2hRecord.draws;
    const advantage_a = (h2hRecord.wins_a - h2hRecord.wins_b) / totalFights;

    return {
      // Returns a factor from -1 (big advantage B) to +1 (big advantage A)
      factor: advantage_a,
      narrative: `Competitor A leads the series ${h2hRecord.wins_a}-${h2hRecord.wins_b}.`
    };
  }
}

export const headToHeadAnalyzer = new HeadToHeadAnalyzer();