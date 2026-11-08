/**
 * Assesses the risk of a given prediction.
 * This is a simplified model that considers probability, odds, and EV.
 * A more advanced model would use odds volatility, data completeness, etc.
 * @param {{probability: number, odds: number, ev: number}} prediction - The prediction object.
 * @returns {{level: string, score: number, description: string}} A risk assessment object.
 */
export const assessRisk = (prediction) => {
  let score = 0;

  // Risk increases with lower probability
  score += (1 - prediction.probability) * 40;

  // Risk increases with higher odds (long shots are risky)
  if (prediction.odds > 3.0) score += (prediction.odds - 3.0) * 10;
  if (prediction.odds > 5.0) score += (prediction.odds - 5.0) * 5;

  // High positive EV can sometimes indicate a mispriced market, which is a form of risk (model vs market)
  if (prediction.ev > 0.5) score += 10;
  
  // Negative EV is a huge risk (it's a bad bet)
  if (prediction.ev < 0) score += 30;

  // Cap the score
  score = Math.min(Math.max(score, 0), 100);

  let level = 'Low';
  let description = 'A well-justified bet with solid probability and value.';
  if (score > 75) {
    level = 'Very High';
    description = 'Extremely speculative. High chance of loss, relies on a major upset or model error.';
  } else if (score > 50) {
    level = 'High';
    description = 'Speculative bet. Either a long shot or the model heavily disagrees with the market.';
  } else if (score > 25) {
    level = 'Medium';
    description = 'A calculated risk. The bet has value but contains elements of uncertainty.';
  }

  return { level, score, description };
};