import { supabase } from '@/lib/customSupabaseClient';
import { handleSupabaseError } from '@/utils/supabaseHelpers';
import { calculateWinProbability, calculateTeamWinProbability } from '@/ai/calculateWinProbability';
import { calculateExpectedValue, calculateValueBet } from '@/ai/calculateEV';
import { calculateKellyCriterion } from '@/ai/kellyCriterion';
import { assessRisk } from '@/ai/riskModel';
import { calculateMomentumIndex, adjustProbabilityForMomentum } from '@/ai/momentumIndex';

// These functions are now for server-side (edge function) use,
// but are kept here to be bundled with the functions.

export const generateUFCPrediction = (fight, settings) => {
  const probabilities = calculateWinProbability(fight.fighter1, fight.fighter2);
  const momentum1 = calculateMomentumIndex(fight.fighter1.recentForm);
  const momentum2 = calculateMomentumIndex(fight.fighter2.recentForm);
  const adjustedProb1 = adjustProbabilityForMomentum(probabilities.fighter1, momentum1, momentum2);

  const processParticipant = (prob, odds, name) => {
    const ev = calculateExpectedValue(prob, odds);
    const kelly = calculateKellyCriterion(prob, odds, settings.bankroll, settings.kelly_fraction);
    const value = calculateValueBet(prob, odds);
    const prediction = {
      participant: name, probability: prob, odds, ev: ev.ev, evPercentage: ev.evPercentage,
      kelly: kelly.adjustedKellyPercentage, recommendedStake: kelly.recommendedStake, confidence: probabilities.confidence,
      edge: value.edge, valuePercentage: value.valuePercentage
    };
    const risk = assessRisk(prediction);
    return { ...prediction, risk };
  };

  const pred1 = processParticipant(adjustedProb1, fight.odds.fighter1, fight.fighter1.name);
  const pred2 = processParticipant(1 - adjustedProb1, fight.odds.fighter2, fight.fighter2.name);

  return {
    fighter1: pred1,
    fighter2: pred2,
    recommendation: pred1.ev > pred2.ev ? pred1 : pred2,
    fightId: fight.id
  };
};

export const generateTeamPrediction = (match, settings, sport) => {
  const probabilities = calculateTeamWinProbability(match.team1, match.team2);
  const momentum1 = calculateMomentumIndex(match.team1.recentForm);
  const momentum2 = calculateMomentumIndex(match.team2.recentForm);
  const adjustedProb1 = adjustProbabilityForMomentum(probabilities.team1, momentum1, momentum2);
  const odds1 = sport === 'football' ? match.odds.team1Win : match.odds.team1;
  const odds2 = sport === 'football' ? match.odds.team2Win : match.odds.team2;
  
  const processParticipant = (prob, odds, name) => {
    const ev = calculateExpectedValue(prob, odds);
    const kelly = calculateKellyCriterion(prob, odds, settings.bankroll, settings.kelly_fraction);
    const value = calculateValueBet(prob, odds);
    const prediction = {
      participant: name, probability: prob, odds, ev: ev.ev, evPercentage: ev.evPercentage,
      kelly: kelly.adjustedKellyPercentage, recommendedStake: kelly.recommendedStake, confidence: probabilities.confidence,
      edge: value.edge, valuePercentage: value.valuePercentage
    };
    const risk = assessRisk(prediction);
    return { ...prediction, risk };
  };

  const pred1 = processParticipant(adjustedProb1, odds1, match.team1.name);
  const pred2 = processParticipant(1 - adjustedProb1, odds2, match.team2.name);
  
  let recommendation = pred1.ev > pred2.ev ? pred1 : pred2;
  // Football can have a draw
  if (sport === 'football' && match.odds.draw) {
    // This is a simplification; a proper 3-way model would be needed.
  }

  return {
    team1: pred1,
    team2: pred2,
    recommendation,
    matchId: match.id
  };
};

// These functions are for client-side use
export const savePrediction = async (predictionData) => {
    const { data, error } = await supabase
        .from('predictions')
        .insert([predictionData])
        .select()
        .single();
    
    handleSupabaseError(error, 'saving prediction');
    return data;
};

export const getPredictions = async (userId) => {
    if (!userId) return []; // Cannot fetch without a user
    const { data, error } = await supabase
        .from('predictions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
    
    handleSupabaseError(error, 'fetching predictions');
    return data || [];
};

export const updatePredictionStatus = async (predictionId, status) => {
    const { data, error } = await supabase
        .from('predictions')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', predictionId)
        .select()
        .single();
    
    handleSupabaseError(error, 'updating prediction status');
    return data;
};