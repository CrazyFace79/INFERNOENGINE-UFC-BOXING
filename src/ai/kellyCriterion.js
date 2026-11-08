/**
 * Calculates the stake percentage according to the Kelly Criterion formula.
 * Kelly % = ((Decimal Odds - 1) * Probability - (1 - Probability)) / (Decimal Odds - 1)
 * Or simplified: Kelly % = Probability - (Losing Probability / (Decimal Odds - 1))
 * @param {number} probability - The estimated probability of winning (0 to 1).
 * @param {number} decimalOdds - The decimal odds for the bet.
 * @param {number} bankroll - The total betting bankroll.
 * @param {number} fraction - The fraction of the Kelly stake to use (e.g., 0.5 for half-Kelly).
 * @returns {{kellyPercentage: number, recommendedStake: number, adjustedKellyPercentage: number}} The raw Kelly percentage, the recommended stake in currency, and the fractionally adjusted percentage.
 */
export const calculateKellyCriterion = (probability, decimalOdds, bankroll, fraction = 1) => {
  if (probability <= 0 || decimalOdds <= 1) {
    return { kellyPercentage: 0, recommendedStake: 0, adjustedKellyPercentage: 0 };
  }

  const b = decimalOdds - 1; // Net odds
  const p = probability;
  const q = 1 - p;

  const kellyFraction = (b * p - q) / b;

  if (kellyFraction <= 0) {
    return { kellyPercentage: 0, recommendedStake: 0, adjustedKellyPercentage: 0 };
  }

  const adjustedKelly = kellyFraction * fraction;
  const recommendedStake = bankroll * adjustedKelly;

  return {
    kellyPercentage: kellyFraction,
    recommendedStake,
    adjustedKellyPercentage: adjustedKelly
  };
};