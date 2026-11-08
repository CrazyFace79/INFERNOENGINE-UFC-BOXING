/**
 * Compares the model's calculated probabilities against market odds to find value.
 */
class OddsComparator {
  /**
   * Converts American odds to implied probability.
   * @param {number} americanOdds - The American odds.
   * @returns {number} The implied probability.
   */
  _getImpliedProbability(americanOdds) {
    if (americanOdds >= 100) {
      return 100 / (americanOdds + 100);
    } else {
      return Math.abs(americanOdds) / (Math.abs(americanOdds) + 100);
    }
  }

  /**
   * Compares model probabilities to market implied probabilities.
   * @param {{a: number, b: number}} modelProbs - The model's calculated win probabilities.
   * @param {{a: number, b: number}} marketOdds - The American odds from the market.
   * @returns {{value_on_A: number, value_on_B: number, narrative: string}} The edge or value on each side.
   */
  compare(modelProbs, marketOdds) {
    const impliedProbA = this._getImpliedProbability(marketOdds.a);
    const impliedProbB = this._getImpliedProbability(marketOdds.b);

    const value_on_A = modelProbs.a - impliedProbA;
    const value_on_B = modelProbs.b - impliedProbB;

    let narrative = "Market odds seem aligned with model probabilities.";
    if (value_on_A > 0.05) { // 5% edge is significant
      narrative = `Significant value detected on Competitor A. Model gives them a ${ (value_on_A * 100).toFixed(1)}% edge over market odds.`;
    } else if (value_on_B > 0.05) {
      narrative = `Significant value detected on Competitor B. Model gives them a ${ (value_on_B * 100).toFixed(1)}% edge over market odds.`;
    }

    return { value_on_A, value_on_B, narrative };
  }
}

export const oddsComparator = new OddsComparator();