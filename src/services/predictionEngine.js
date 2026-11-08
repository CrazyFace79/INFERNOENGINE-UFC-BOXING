import { calculateWinProbability, calculateTeamWinProbability } from '@/ai/calculateWinProbability';
import { calculateExpectedValue, calculateValueBet } from '@/ai/calculateEV';
import { calculateKellyCriterion } from '@/ai/kellyCriterion';
import { assessRisk } from '@/ai/riskModel';
import { calculateMomentum } from '@/ai/momentumModel';
import { dataQualityService } from '@/services/dataQualityService';
import ufcFighters from '@/data/ufc_fighters.json';

const norm = (n = '') => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z ]/g, '').trim();
const ufcIndex = new Map(ufcFighters.map(f => [norm(f.name), f]));
export const findUfcFighter = (name) => ufcIndex.get(norm(name));

// Probabilidad justa del mercado (sin margen de la casa) a partir de cuotas decimales
const noVig = (oa, ob) => {
  if (!(oa > 1) || !(ob > 1)) return null;
  const a = 1 / oa, b = 1 / ob;
  return { a: a / (a + b), b: b / (a + b) };
};
const hasStats = (c) => c && ['winRate', 'strikeAccuracy', 'defense'].every(k => Number.isFinite(c[k]));
const eloProb = (ea, eb) => 1 / (1 + Math.pow(10, (eb - ea) / 400));

const defaultFighterStats = {
  winRate: 85, strikeAccuracy: 50, takedownAccuracy: 0, submissionRate: 0,
  knockoutPower: 60, defense: 60, fights: 20, recentForm: ["win", "win", "win", "loss", "win"]
};

const defaultTeamStats = {
  winRate: 50, offensiveRating: 100, defensiveRating: 100, last5Wins: 2.5,
  isHome: false, h2hWins: 5, recentForm: ["win", "loss", "win", "loss", "draw"]
};

const processParticipant = (prob, odds, name, settings, confidence) => {
  const ev = calculateExpectedValue(prob, odds);
  const kelly = calculateKellyCriterion(prob, odds, settings.bankroll, settings.kellyFraction);
  const value = calculateValueBet(prob, odds);
  const prediction = {
    participant: name, probability: prob, odds, ev: ev.ev, evPercentage: ev.evPercentage,
    kelly: kelly.adjustedKellyPercentage, recommendedStake: kelly.recommendedStake, confidence,
    edge: value.edge, valuePercentage: value.valuePercentage
  };
  const risk = assessRisk(prediction);
  return { ...prediction, risk };
};

const getEnrichedEvent = (sport, event) => {
    const qualityReport = dataQualityService.runFullCheck(sport, event);
    // The event object is mutated by the quality service to fill in missing data.
    console.log(`Data quality for ${event.name}: ${qualityReport.overallScore}%`);
    return event;
};

export const generatePrediction = (sport, originalEvent, settings) => {
    const event = getEnrichedEvent(sport, originalEvent);
    const effectiveSettings = settings || { bankroll: 1000, kellyFraction: 0.25 };

    switch (sport) {
        case 'ufc':
        case 'boxing':
        case 'k1': {
            const fight = sport === 'ufc' ? event.fights[0] : event;
            const fighter1 = fight.competitor_a;
            const fighter2 = fight.competitor_b;
            const odds = { fighter1: fight.odds.competitor_a, fighter2: fight.odds.competitor_b };

            let prob1, confidence, source;
            const db1 = sport === 'ufc' ? findUfcFighter(fighter1.name) : null;
            const db2 = sport === 'ufc' ? findUfcFighter(fighter2.name) : null;
            if (db1 && db2) {
                prob1 = Math.min(0.95, Math.max(0.05, eloProb(db1.elo, db2.elo)));
                confidence = 0.5 + Math.min(0.4, Math.abs(prob1 - 0.5));
                source = 'elo';
            } else if (hasStats(fighter1) && hasStats(fighter2)) {
                const probabilities = calculateWinProbability(fighter1, fighter2);
                const momentumEffect = (calculateMomentum(fighter1.recentForm) - calculateMomentum(fighter2.recentForm)) / 2000;
                prob1 = Math.max(0.05, Math.min(0.95, probabilities.fighter1 + momentumEffect));
                confidence = probabilities.confidence;
                source = 'stats';
            } else {
                const fair = noVig(odds.fighter1, odds.fighter2);
                prob1 = fair ? fair.a : 0.5;
                confidence = 0.5;
                source = 'market';
            }
            let prob2 = 1 - prob1;

            const pred1 = processParticipant(prob1, odds.fighter1, fighter1.name, effectiveSettings, confidence);
            const pred2 = processParticipant(prob2, odds.fighter2, fighter2.name, effectiveSettings, confidence);

            return {
                prediction_details: { [fighter1.name]: pred1, [fighter2.name]: pred2 },
                recommendation: pred1.ev > pred2.ev ? pred1 : pred2,
                source,
            };
        }
        case 'football':
        case 'nba':
        case 'tennis': {
            const isFootball = sport === 'football';
            const team1 = { ...defaultTeamStats, ...event.competitor_a, isHome: true, name: event.competitor_a.name };
            const team2 = { ...defaultTeamStats, ...event.competitor_b, isHome: false, name: event.competitor_b.name };
            const odds = {
                team1: isFootball ? null : event.odds.competitor_a,
                team2: isFootball ? null : event.odds.competitor_b,
                team1Win: isFootball ? event.odds.competitor_a : null,
                team2Win: isFootball ? event.odds.competitor_b : null,
                draw: isFootball ? event.odds.draw : null,
            };

            let probabilities = calculateTeamWinProbability(team1, team2);
            const teamHasData = (c) => c && Number.isFinite(c.winRate) && Number.isFinite(c.offensiveRating);
            if (!(teamHasData(event.competitor_a) && teamHasData(event.competitor_b))) {
                const oa = isFootball ? odds.team1Win : odds.team1, ob = isFootball ? odds.team2Win : odds.team2;
                const inv = [oa, ob, isFootball ? odds.draw : null].map(o => (o > 1 ? 1 / o : 0));
                const tot = inv.reduce((x, y) => x + y, 0) || 1;
                probabilities = { team1: inv[0] / tot || 0.5, team2: inv[1] / tot || 0.5, draw: inv[2] / tot, confidence: 0.5 };
            }
            const pred1 = processParticipant(probabilities.team1, (isFootball ? odds.team1Win : odds.team1), team1.name, effectiveSettings, probabilities.confidence);
            const pred2 = processParticipant(probabilities.team2, (isFootball ? odds.team2Win : odds.team2), team2.name, effectiveSettings, probabilities.confidence);
            
            let recommendation = pred1.ev > pred2.ev ? pred1 : pred2;
            let drawPred = null;
            if (isFootball) {
                drawPred = processParticipant(probabilities.draw, odds.draw, "Draw", effectiveSettings, probabilities.confidence);
                if (drawPred.ev > recommendation.ev) {
                    recommendation = drawPred;
                }
            }

            const prediction_details = { [team1.name]: pred1, [team2.name]: pred2 };
            if(drawPred) prediction_details["Draw"] = drawPred;

            return { prediction_details, recommendation };
        }
        default:
            console.error(`Unsupported sport for analysis: ${sport}`);
            return null;
    }
};