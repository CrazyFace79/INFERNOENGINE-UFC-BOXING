/**
 * Converts American odds to implied probability.
 * @param {number} americanOdds - The American odds (e.g., -110, +150).
 * @returns {number} The implied probability as a decimal (e.g., 0.5238).
 */
export function convertAmericanToProbability(americanOdds) {
  if (americanOdds >= 100) {
    return 100 / (americanOdds + 100);
  } else if (americanOdds < 100) {
    return Math.abs(americanOdds) / (Math.abs(americanOdds) + 100);
  }
  return 0;
}

/**
 * Calculates the implied probabilities for a set of odds, including removing the vigorish (juice).
 * @param {object} odds - An object with odds for each competitor, e.g., { competitor_a: -110, competitor_b: -110 }.
 * @returns {object} An object with probabilities, e.g., { competitor_a: 0.5, competitor_b: 0.5, vig: 0.045 }.
 */
export function calculateImpliedProbability(odds) {
  const probA = convertAmericanToProbability(odds.competitor_a);
  const probB = convertAmericanToProbability(odds.competitor_b);

  const totalProb = probA + probB;
  const vig = totalProb - 1;

  // No-vig probabilities
  const noVigProbA = probA / totalProb;
  const noVigProbB = probB / totalProb;

  return {
    competitor_a: noVigProbA,
    competitor_b: noVigProbB,
    vig: vig,
  };
}