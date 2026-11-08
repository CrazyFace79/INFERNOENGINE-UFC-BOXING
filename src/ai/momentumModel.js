/**
 * Calculates a momentum score based on a series of recent results.
 * More recent games are weighted more heavily.
 * @param {Array<string>} recentResults - An array of recent results (e.g., ['win', 'loss', 'draw']).
 * @returns {number} A momentum score from -100 to 100.
 */
export const calculateMomentum = (recentResults) => {
  if (!recentResults || recentResults.length === 0) return 0;

  const weights = recentResults.map((_, index) => 1 + (index / recentResults.length)); // Linear weighting
  let score = 0;
  let totalWeight = 0;

  recentResults.forEach((result, index) => {
    const weight = weights[index];
    if (result === 'win') {
      score += 1 * weight;
    } else if (result === 'loss') {
      score -= 1 * weight;
    }
    // Draws have a neutral (0) impact on momentum
    totalWeight += weight;
  });

  if (totalWeight === 0) return 0;

  // Normalize to a -1 to 1 scale, then multiply by 100
  return (score / totalWeight) * 100;
};