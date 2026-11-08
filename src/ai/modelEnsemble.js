import { probabilityCalculator } from '@/ai/models/probabilityCalculator';
import { expectedValueCalculator } from '@/ai/models/expectedValueCalculator';
import { kellyCalculator } from '@/ai/models/kellyCalculator';
import { riskAssessment } from '@/ai/models/riskAssessment';
import { momentumAnalyzer } from '@/ai/models/momentumAnalyzer';
import { bayesianUpdater } from '@/ai/models/bayesianUpdater';
import { monteCarloSimulator } from '@/ai/models/monteCarloSimulator';
import { oddsComparator } from '@/ai/models/oddsComparator';
import { injuryImpactCalculator } from '@/ai/models/injuryImpactCalculator';
import { formTrendAnalyzer } from '@/ai/models/formTrendAnalyzer';
import { headToHeadAnalyzer } from '@/ai/models/headToHeadAnalyzer';
import { styleMatchupAnalyzer } from '@/ai/models/styleMatchupAnalyzer';
import { homeAwayAnalyzer } from '@/ai/models/homeAwayAnalyzer';
import { weatherImpactCalculator } from '@/ai/models/weatherImpactCalculator';
import { crowdSentimentAnalyzer } from '@/ai/models/crowdSentimentAnalyzer';
import { expertConsensusAnalyzer } from '@/ai/models/expertConsensusAnalyzer';
import { lineMovementAnalyzer } from '@/ai/models/lineMovementAnalyzer';
import { correlationAnalyzer } from '@/ai/models/correlationAnalyzer';
import { anomalyDetector } from '@/ai/models/anomalyDetector';

/**
 * Combines the outputs of all individual AI models into a single, weighted prediction.
 */
class ModelEnsemble {
  constructor() {
    this.models = {
      probability: { func: probabilityCalculator.calculateWinProbability, weight: 0.25 },
      ev: { func: expectedValueCalculator.calculateEV, weight: 0.15 },
      risk: { func: riskAssessment.assess, weight: 0.10 },
      momentum: { func: momentumAnalyzer.analyze, weight: 0.05 },
      form: { func: formTrendAnalyzer.analyze, weight: 0.05 },
      h2h: { func: headToHeadAnalyzer.analyze, weight: 0.05 },
      style: { func: styleMatchupAnalyzer.analyze, weight: 0.05 },
      injury: { func: injuryImpactCalculator.calculate, weight: 0.10 },
      lineMovement: { func: lineMovementAnalyzer.analyze, weight: 0.05 },
      oddsComparison: { func: oddsComparator.compare, weight: 0.10 },
      // Other models can be added here with their respective weights
    };
  }

  /**
   * Runs the full analysis by combining weighted scores from all models.
   * @param {object} eventData - Comprehensive data for the event, including competitors, stats, odds, etc.
   * @returns {object} A final recommendation object with combined scores and insights.
   */
  run(eventData) {
    console.log('[ModelEnsemble] Running full analysis...');
    
    // Anomaly detection runs first to flag potential issues
    const anomalies = anomalyDetector.detect(eventData);
    if (anomalies.length > 0) {
        console.warn('[ModelEnsemble] Anomalies detected:', anomalies);
    }
    
    // --- Core Probability Calculation ---
    let baseProbs = this.models.probability.func(eventData.competitorA.stats, eventData.competitorB.stats);

    // --- Bayesian Updates ---
    // Apply updates for new information like injuries or late news
    if (eventData.latestNews && eventData.latestNews.impact) {
      baseProbs = bayesianUpdater.update(baseProbs, eventData.latestNews.impact);
    }
     if (eventData.competitorA.injuries?.length > 0) {
        const injuryImpact = this.models.injury.func(eventData.competitorA.injuries);
        baseProbs = bayesianUpdater.update(baseProbs, { competitorA: -injuryImpact, competitorB: injuryImpact });
    }
     if (eventData.competitorB.injuries?.length > 0) {
        const injuryImpact = this.models.injury.func(eventData.competitorB.injuries);
        baseProbs = bayesianUpdater.update(baseProbs, { competitorA: injuryImpact, competitorB: -injuryImpact });
    }


    // --- Calculate Core Metrics ---
    const ev = this.models.ev.func(baseProbs, eventData.marketOdds);
    const kelly = kellyCalculator.calculate(baseProbs.a, eventData.marketOdds.a);

    // --- Gather Insights from other models ---
    const risk = this.models.risk.func(eventData);
    const momentum = this.models.momentum.func(eventData);
    const lineMovement = this.models.lineMovement.func(eventData.oddsHistory);
    const valueOpportunity = this.models.oddsComparison.func(baseProbs, eventData.marketOdds);


    // --- Final Weighted Recommendation (Conceptual) ---
    // In a real scenario, you'd combine these factors into a final confidence score or decision.
    // This is a simplified example.
    let recommendationConfidence = (baseProbs.a * 0.5) + (ev.a * 0.3) + (momentum.a * 0.1) + (risk.a_factor * -0.1);
    recommendationConfidence = Math.max(0, Math.min(1, recommendationConfidence)); // Clamp between 0 and 1

    return {
        finalProbabilities: baseProbs,
        expectedValue: ev,
        kellyStake: kelly,
        riskProfile: risk,
        momentum,
        lineMovement,
        valueOpportunity,
        anomalies,
        finalRecommendation: {
            pick: recommendationConfidence > 0.55 ? eventData.competitorA.name : (recommendationConfidence < 0.45 ? eventData.competitorB.name : 'No Edge'),
            confidence: recommendationConfidence,
            narrative: `The model leans towards ${recommendationConfidence > 0.5 ? eventData.competitorA.name : eventData.competitorB.name} due to a combination of favorable stats and perceived market value. Risk factors are considered ${risk.overallRisk}.`
        }
    };
  }
}

export const modelEnsemble = new ModelEnsemble();