/**
 * Calculates the Expected Value (EV) of a bet.
 * EV = (Probability of Winning * Decimal Odds) - 1
 * @param {number} probability - The estimated probability of winning (0 to 1).
 * @param {number} decimalOdds - The decimal odds offered by the bookmaker.
 * @returns {{ev: number, evPercentage: number}} The raw EV and the EV as a percentage.
 */
export const calculateExpectedValue = (probability, decimalOdds) => {
  if (decimalOdds <= 1) return { ev: -1, evPercentage: -100 };
  const ev = (probability * decimalOdds) - 1;
  return { ev, evPercentage: ev * 100 };
};

/**
 * Determines if a bet is a "value bet" (positive EV).
 * A value bet exists if the probability of an outcome is greater than the implied probability from the odds.
 * @param {number} probability - The estimated probability of winning (0 to 1).
 * @param {number} decimalOdds - The decimal odds offered by the bookmaker.
 * @returns {{isValueBet: boolean, edge: number, valuePercentage: number}} Whether it's a value bet, and the "edge" or value percentage.
 */
export const calculateValueBet = (probability, decimalOdds) => {
  if (decimalOdds <= 1) return { isValueBet: false, edge: -1, valuePercentage: -100 };
  const impliedProbability = 1 / decimalOdds;
  const edge = probability - impliedProbability;
  const isValueBet = edge > 0;
  return { isValueBet, edge, valuePercentage: (edge / impliedProbability) * 100 };
};