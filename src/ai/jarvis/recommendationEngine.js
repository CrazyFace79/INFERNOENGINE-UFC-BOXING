import { bankrollManager } from './bankrollManager';
import { kellyCalculator } from '@/ai/models/kellyCalculator';

/**
 * Generates a complete betting recommendation including stake sizing.
 */
class RecommendationEngine {
  /**
   * Creates a final recommendation object.
   * @param {object} opportunity - The opportunity object containing the event, analysis, and pick.
   * @param {object} userSettings - The user's settings.
   * @returns {object} A detailed recommendation object.
   */
  generate(opportunity, userSettings) {
    const { event, analysis, pick } = opportunity;
    const isPickA = pick === 'A';
    
    const probability = isPickA ? analysis.finalProbabilities.a : analysis.finalProbabilities.b;
    const odds = isPickA ? event.odds.a : event.odds.b;
    const competitorName = isPickA ? event.competitors.a.name : event.competitors.b.name;

    // 1. Calculate raw Kelly fraction
    const rawKelly = kellyCalculator.calculate(probability, odds);

    // 2. Get bet size from bankroll manager
    const stake = bankrollManager.calculateBetSize(rawKelly, userSettings);

    if (stake < 0.01) {
        return null; // Stake is too small to be worth it.
    }

    const decimalOdds = odds >= 100 ? (odds / 100) + 1 : (100 / Math.abs(odds)) + 1;

    return {
      pick: competitorName,
      odds,
      decimalOdds,
      stake: parseFloat(stake.toFixed(2)),
      potentialProfit: parseFloat((stake * (decimalOdds - 1)).toFixed(2)),
    };
  }
}

export const recommendationEngine = new RecommendationEngine();