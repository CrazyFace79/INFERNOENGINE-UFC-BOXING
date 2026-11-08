import { modelEnsemble } from '@/ai/modelEnsemble';
import { opportunityDetector } from '@/ai/jarvis/opportunityDetector';
import { recommendationEngine } from '@/ai/jarvis/recommendationEngine';
import { verdictGenerator } from '@/ai/jarvis/verdictGenerator';
import { explanationGenerator } from '@/ai/jarvis/explanationGenerator';

/**
 * The main orchestration service for the JARVIS assistant.
 */
class JarvisService {
  /**
   * Scans all upcoming events to find valuable betting opportunities.
   * @param {Array<object>} events - A list of all upcoming events.
   * @param {object} userSettings - The user's current settings.
   * @returns {Promise<Array<object>>} A list of fully-formed opportunity objects.
   */
  async findOpportunities(events, userSettings) {
    if (!events || events.length === 0 || !userSettings) {
      return [];
    }

    console.log(`[JARVIS] Scanning ${events.length} events...`);

    const analysisPromises = events.map(async (event) => {
      // 1. Create detailed event data for the model ensemble.
      // In a real app, this would involve fetching detailed stats from a DB/API.
      const detailedEventData = this.createDetailedEventData(event);

      // 2. Run the full AI model ensemble analysis.
      const analysis = modelEnsemble.run(detailedEventData);
      
      // 3. Detect if the analysis constitutes an opportunity.
      const opportunity = opportunityDetector.detect(event, analysis, userSettings);

      if (opportunity) {
        // 4. If it's an opportunity, generate the full recommendation.
        const recommendation = recommendationEngine.generate(opportunity, userSettings);
        if(!recommendation) return null; // Abort if stake is too small

        // 5. Generate the verdict (BET/NO BET) and confidence.
        const { verdict, confidence } = verdictGenerator.generate(opportunity, recommendation);
        
        if (verdict === 'BET') {
            const finalOpportunity = { ...opportunity, recommendation, verdict, confidence };
            // 6. Generate a human-readable explanation.
            finalOpportunity.explanation = explanationGenerator.generate(finalOpportunity);
            return finalOpportunity;
        }
      }
      
      return null;
    });

    const results = await Promise.all(analysisPromises);
    
    // Filter out nulls and sort by confidence.
    return results
      .filter(opp => opp !== null)
      .sort((a, b) => b.confidence - a.confidence);
  }

  /**
   * Mocks detailed data needed for the AI models.
   * @param {object} event - The basic event data from the `upcoming_events` table.
   * @returns {object} A more detailed event object.
   */
  createDetailedEventData(event) {
    const getMockStats = () => ({
      striking_accuracy: Math.random() * 0.4 + 0.3, // 30-70%
      takedown_defense: Math.random() * 0.4 + 0.4, // 40-80%
      win_rate: Math.random() * 0.4 + 0.5, // 50-90%
      age: Math.floor(Math.random() * 15) + 22,
    });
    
    return {
      ...event,
      competitorA: { name: event.competitors.a.name, stats: getMockStats(), form: ['W', 'W', 'L'], style: 'STRIKER' },
      competitorB: { name: event.competitors.b.name, stats: getMockStats(), form: ['L', 'W', 'W'], style: 'GRAPPLER' },
      marketOdds: { a: event.odds.a, b: event.odds.b },
      oddsHistory: [ { odds: { a: event.odds.a - 10, b: event.odds.b + 10 }, timestamp: '...'} ,{ odds: event.odds, timestamp: '...'} ],
    };
  }
}

export const jarvisService = new JarvisService();