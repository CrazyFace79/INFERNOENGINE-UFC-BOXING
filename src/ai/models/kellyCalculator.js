/**
 * Calculates the optimal bet size using the Kelly Criterion.
 */
class KellyCalculator {

   /**
   * Converts American odds to decimal odds.
   * @param {number} americanOdds - The American odds.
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
   * Calculates the Kelly stake as a fraction of the bankroll.
   * @param {number} probability - The calculated win probability (0 to 1).
   * @param {number} americanOdds - The American odds for the bet.
   * @returns {number} The suggested fraction of bankroll to wager (0 to 1). Returns 0 if EV is negative.
   */
  calculate(probability, americanOdds) {
    const decimalOdds = this._americanToDecimal(americanOdds);
    const b = decimalOdds - 1; // Net winnings on a $1 bet

    const ev = (probability * b) - (1 - probability);
    if (ev <= 0) {
        return 0; // Don't bet if there's no positive expected value.
    }

    const kellyFraction = ((probability * b) - (1 - probability)) / b;
    
    // Clamp the value to be safe, never bet more than 100% of bankroll.
    return Math.max(0, Math.min(1, kellyFraction));
  }
}

export const kellyCalculator = new KellyCalculator();