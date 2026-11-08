/**
 * Calculates the Expected Value (EV) of a bet.
 */
class ExpectedValueCalculator {

  /**
   * Converts American odds to decimal odds.
   * @param {number} americanOdds - The American odds (e.g., -110, +200).
   * @returns {number} The decimal odds.
   */
  _americanToDecimal(americanOdds) {
    if (americanOdds >= 100) {
      return (americanOdds / 100) + 1;
    } else {
      return (100 / Math.abs(americanOdds)) + 1;
    }
  }

  /**
   * Calculates the EV for both competitors.
   * @param {{a: number, b: number}} probabilities - The calculated win probabilities.
   * @param {{a: number, b: number}} americanOdds - The market odds for each competitor.
   * @returns {{a: number, b: number}} The calculated EV for a $1 bet on each competitor.
   */
  calculateEV(probabilities, americanOdds) {
    const decimalOddsA = this._americanToDecimal(americanOdds.a);
    const decimalOddsB = this._americanToDecimal(americanOdds.b);

    const evA = (probabilities.a * (decimalOddsA - 1)) - ((1 - probabilities.a) * 1);
    const evB = (probabilities.b * (decimalOddsB - 1)) - ((1 - probabilities.b) * 1);

    return { a: evA, b: evB };
  }
}

export const expectedValueCalculator = new ExpectedValueCalculator();