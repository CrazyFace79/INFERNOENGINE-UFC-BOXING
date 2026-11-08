import { getUpcomingEvents as getMockEvents } from '@/services/mockDataService';
import { runFullAnalysis } from '@/services/predictionEngine';
import { simpleBayesianUpdate } from '@/ai/bayesianUpdater';
import { reinforceData } from '@/ingest/dataReinforcement';

/**
 * Deadpool Assistant - The core orchestration engine.
 */
class DeadpoolAssistant {
  constructor() {
    this.name = "Deadpool Assistant v7.0";
    this.events = { ufc: [], football: [], nba: [], boxing: [], k1: [], tennis: [] };
    this.analysisCache = new Map();
    // Stub for injury list. In a real app, this would come from an API.
    this.injuryList = ['Conor McGregor', 'Neymar Jr.', 'Novak Djokovic']; 
    this.injuredCompetitors = [];
  }

  /**
   * Scans all supported sports for upcoming events from mock data.
   */
  scanAllSports() {
    console.log("Scanning all sports for upcoming events...");
    this.events.ufc = getMockEvents('ufc');
    this.events.football = getMockEvents('football');
    this.events.nba = getMockEvents('nba');
    this.events.boxing = getMockEvents('boxing');
    this.events.k1 = getMockEvents('k1');
    this.events.tennis = getMockEvents('tennis');
    console.log(`Scan complete.`);
    return this.events;
  }

  /**
   * Simulates querying external APIs and reinforcing the data.
   */
  queryAPIs() {
    console.log("Reinforcing data from 'API queries' (mock)...");
    Object.keys(this.events).forEach(sport => {
        if (this.events[sport].length === 0) return;
        
        if (['ufc', 'boxing', 'k1'].includes(sport)) {
            this.events[sport].forEach(event => {
                const competitors = event.fights ? event.fights.flatMap(f => [f.competitor_a, f.competitor_b]) : [event.competitor_a, event.competitor_b];
                competitors.forEach(c => { if(c) c = reinforceData(c, 'fighter')});
            });
        }
    });
    console.log("Data reinforcement complete.");
  }
  
  /**
   * Checks for injuries affecting competitors in the scanned events.
   * Modifies the competitor object to include an injury flag.
   */
  checkInjuries() {
    console.log("Checking for injuries...");
    this.injuredCompetitors = [];
    Object.values(this.events).flat().forEach(event => {
      const competitors = event.fights ? event.fights.flatMap(f => [f.competitor_a, f.competitor_b]) : [event.competitor_a, event.competitor_b];
      competitors.forEach(competitor => {
        if (competitor && this.injuryList.includes(competitor.name)) {
          competitor.hasInjury = true;
          this.injuredCompetitors.push(competitor.name);
          console.log(`Injury detected for: ${competitor.name}`);
        }
      });
    });
  }

  getInjuredCompetitors() {
    return [...new Set(this.injuredCompetitors)];
  }

  /**
   * Updates probabilities based on new evidence (like injuries).
   * This is a simplified demonstration.
   */
  runBayesianUpdate() {
    console.log("Running Bayesian updates on all models...");
    this.analysisCache.forEach((analysis, key) => {
      const { competitor1, competitor2 } = analysis.context;
      let prob1 = analysis.prediction.fighter1.probability;

      prob1 = simpleBayesianUpdate(prob1, {
        hasInjury: competitor1.hasInjury || false,
        oddsMovedFavorably: false // Stub
      });
      
      const updatedAnalysis = { ...analysis };
      updatedAnalysis.prediction.fighter1.probability = prob1;
      updatedAnalysis.prediction.fighter2.probability = 1 - prob1;

      this.analysisCache.set(key, updatedAnalysis);
      console.log(`Updated analysis for ${competitor1.name} vs ${competitor2.name}`);
    });
  }
  
  /**
   * Detects value opportunities (+EV bets) from the analyzed events.
   * @param {number} minEV - The minimum Expected Value percentage to consider.
   * @returns {Array<object>} A list of value opportunities.
   */
  detectValueOpportunities(minEV = 5.0) {
    console.log(`Detecting value opportunities with EV > ${minEV}%...`);
    const opportunities = [];
    this.analysisCache.forEach(analysis => {
        const { prediction } = analysis;
        const recommendations = [prediction.fighter1, prediction.fighter2, prediction.team1, prediction.team2, prediction.player1, prediction.player2].filter(Boolean);
        
        recommendations.forEach(rec => {
            if (rec && rec.evPercentage > minEV) {
                opportunities.push({
                    participant: rec.participant,
                    ev: rec.evPercentage,
                    odds: rec.odds,
                    probability: rec.probability,
                    event: analysis.context.name
                });
            }
        });
    });
    console.log(`Found ${opportunities.length} value opportunities.`);
    return opportunities;
  }

  /**
   * Generates a final verdict for a specific event after running analysis.
   * @param {string} sport - The sport of the event.
   * @param {object} event - The event object.
   * @param {object} settings - User settings for bankroll, risk, etc.
   * @returns {{recommendation: string, details: object, explanation: string}}
   */
  generateVerdict(sport, event, settings) {
    const analysis = runFullAnalysis(sport, event, settings);
    if (!analysis) return null;

    this.analysisCache.set(event.id, { context: event, prediction: analysis });
    
    const { recommendation } = analysis;
    if (recommendation.ev > 0 && (!recommendation.risk || !recommendation.risk.level.includes('High'))) {
        return {
            recommendation: 'BET',
            details: recommendation,
            explanation: `The model found a +${recommendation.evPercentage.toFixed(2)}% EV on ${recommendation.participant}.`
        };
    } else {
        return {
            recommendation: 'NO BET',
            details: recommendation,
            explanation: `No significant value or risk too high. Best option EV: ${recommendation.evPercentage.toFixed(2)}%.`
        };
    }
  }
}

export const deadpoolAssistant = new DeadpoolAssistant();