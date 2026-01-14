// COMBAT INTELLIGENCE ENGINE (CIE)
// Decides WHO should win - NO market data, NO odds, NO EV
// Pure fight analysis

import type { Fighter, CombatRead, CombatScoreFactors, Sport } from '@/types/combat';

/**
 * Calculate Momentum Score based on recent streak
 * +10 → 3+ win streak
 * +5 → 2 wins
 * −5 → 2 losses
 * −10 → 3+ loss streak
 */
function calculateMomentum(fighter: Fighter): number {
  const streak = fighter.streak;
  if (streak >= 3) return 10;
  if (streak === 2) return 5;
  if (streak === -2) return -5;
  if (streak <= -3) return -10;
  return 0;
}

/**
 * Calculate Victory Method Score
 * KO/TKO > 50% → +10
 * SUB dominant → +8
 * Only decisions → +3
 */
function calculateVictoryMethod(fighter: Fighter): number {
  const totalWins = fighter.wins.total;
  if (totalWins === 0) return 0;

  const koRate = fighter.wins.ko / totalWins;
  const subRate = fighter.wins.sub / totalWins;
  const decRate = fighter.wins.dec / totalWins;

  if (koRate > 0.5) return 10;
  if (subRate > 0.4) return 8;
  if (koRate > 0.3 || subRate > 0.3) return 6;
  if (decRate > 0.7) return 3;
  return 4;
}

/**
 * Calculate Loss Method Score (CRITICAL)
 * KO losses > 30% → −12
 * SUB losses > 30% → −10
 * Finished in last 2 → −8
 */
function calculateLossMethod(fighter: Fighter): number {
  const totalLosses = fighter.losses.total;
  if (totalLosses === 0) return 5; // Bonus for undefeated/few losses

  const koLossRate = fighter.losses.ko / totalLosses;
  const subLossRate = fighter.losses.sub / totalLosses;

  let score = 0;

  if (koLossRate > 0.3) score -= 12;
  else if (koLossRate > 0.2) score -= 6;

  if (subLossRate > 0.3) score -= 10;
  else if (subLossRate > 0.2) score -= 5;

  // Check last 2 fights for finishes
  const recentFinishes = fighter.lastFights
    .slice(0, 2)
    .filter(f => f.result === 'L' && (f.method === 'KO/TKO' || f.method === 'SUB' || f.method === 'TKO'));

  if (recentFinishes.length > 0) score -= 8;

  return score;
}

/**
 * Calculate Durability Score
 * Never KO'd → +10
 * Not finished in 5+ fights → +8
 * Recent KO loss → −10
 */
function calculateDurability(fighter: Fighter): number {
  if (fighter.losses.ko === 0 && fighter.losses.sub === 0) return 10;
  
  const recentKO = fighter.lastFights
    .slice(0, 5)
    .some(f => f.result === 'L' && (f.method === 'KO/TKO' || f.method === 'TKO'));

  if (recentKO) return -10;

  const finishLosses = fighter.losses.ko + fighter.losses.sub;
  const totalFights = fighter.wins.total + fighter.losses.total;

  if (totalFights >= 10 && finishLosses === 0) return 10;
  if (finishLosses <= 1 && totalFights >= 5) return 8;
  if (finishLosses <= 2) return 4;

  return 0;
}

/**
 * Calculate Style Matchup Score
 * Grappler vs weak TDD → +12
 * Striker vs glass chin → +12
 * Bad style matchup → −10
 */
function calculateStyleMatchup(fighter: Fighter, opponent: Fighter): number {
  // Determine fighter styles
  const isStriker = fighter.wins.ko / Math.max(fighter.wins.total, 1) > 0.4;
  const isGrappler = fighter.wins.sub / Math.max(fighter.wins.total, 1) > 0.3;

  const opponentChinWeak = opponent.losses.ko / Math.max(opponent.losses.total, 1) > 0.3;
  const opponentSubWeak = opponent.losses.sub / Math.max(opponent.losses.total, 1) > 0.3;

  let score = 0;

  // Striker vs weak chin
  if (isStriker && opponentChinWeak) score += 12;
  
  // Grappler vs sub-vulnerable opponent
  if (isGrappler && opponentSubWeak) score += 12;

  // Counter matchups
  const opponentIsStriker = opponent.wins.ko / Math.max(opponent.wins.total, 1) > 0.4;
  const opponentIsGrappler = opponent.wins.sub / Math.max(opponent.wins.total, 1) > 0.3;

  if (isStriker && opponentIsGrappler && !opponentChinWeak) score -= 5;
  if (isGrappler && opponentIsStriker && !opponentSubWeak) score -= 5;

  return Math.max(-10, Math.min(12, score));
}

/**
 * Calculate Age & Wear Score
 * 24-32 years → +8
 * 35+ with wars → −12
 * Heavy accumulated damage → −8
 */
function calculateAgeWear(fighter: Fighter): number {
  const age = fighter.age;
  const totalFights = fighter.wins.total + fighter.losses.total;
  const finishLosses = fighter.losses.ko + fighter.losses.sub;

  // Prime age bonus
  if (age >= 24 && age <= 32) {
    return 8;
  }

  // Age penalty
  if (age >= 35) {
    // Check for accumulated damage
    if (finishLosses >= 3 || totalFights > 30) return -12;
    return -6;
  }

  // Young but inexperienced
  if (age < 24) return 2;

  // 33-34 range
  if (finishLosses >= 4) return -8;
  return 0;
}

/**
 * Predict likely finish based on fighter stats
 */
function predictLikelyFinish(winner: Fighter, loser: Fighter): string {
  const winnerKORate = winner.wins.ko / Math.max(winner.wins.total, 1);
  const winnerSubRate = winner.wins.sub / Math.max(winner.wins.total, 1);
  const loserKOLossRate = loser.losses.ko / Math.max(loser.losses.total, 1);
  const loserSubLossRate = loser.losses.sub / Math.max(loser.losses.total, 1);

  // High finish potential
  if (winnerKORate > 0.4 && loserKOLossRate > 0.25) {
    const round = loserKOLossRate > 0.4 ? 'R1-R2' : 'R2-R3';
    return `KO/TKO ${round}`;
  }

  if (winnerSubRate > 0.35 && loserSubLossRate > 0.25) {
    return 'SUB R2-R3';
  }

  // Decision likely
  if (winner.wins.dec / Math.max(winner.wins.total, 1) > 0.5) {
    return 'UD (Decision)';
  }

  return 'DEC/TKO R3+';
}

/**
 * Generate reasoning based on factors
 */
function generateReasoning(
  winner: Fighter,
  loser: Fighter,
  factors: CombatScoreFactors
): string[] {
  const reasons: string[] = [];

  if (factors.momentum >= 5) {
    reasons.push(`${winner.name} on ${winner.streak}+ fight win streak`);
  }

  if (factors.victoryMethod >= 8) {
    const koRate = Math.round((winner.wins.ko / winner.wins.total) * 100);
    reasons.push(`Finisher: ${koRate}% KO rate`);
  }

  if (factors.lossMethod <= -8) {
    const koLossRate = Math.round((loser.losses.ko / loser.losses.total) * 100);
    reasons.push(`Opponent loses ${koLossRate}% by KO - chin exposed`);
  }

  if (factors.durability >= 8) {
    reasons.push(`${winner.name} never been finished`);
  }

  if (factors.styleMatchup >= 10) {
    reasons.push('Dominant style matchup advantage');
  }

  if (factors.ageWear >= 6) {
    reasons.push(`Prime age (${winner.age}) with low mileage`);
  } else if (factors.ageWear <= -8) {
    reasons.push(`${loser.name} showing age/wear at ${loser.age}`);
  }

  return reasons.length > 0 ? reasons : ['Statistical edge across multiple factors'];
}

/**
 * MAIN CIE FUNCTION
 * Analyzes a fight and returns a CombatRead
 * NO MARKET DATA - Pure fight intelligence
 */
export function analyzeFight(
  fighter1: Fighter,
  fighter2: Fighter,
  sport: Sport,
  eventName: string,
  eventDate: string
): CombatRead {
  // Calculate all factors for both fighters
  const f1Factors: CombatScoreFactors = {
    momentum: calculateMomentum(fighter1),
    victoryMethod: calculateVictoryMethod(fighter1),
    lossMethod: calculateLossMethod(fighter1),
    durability: calculateDurability(fighter1),
    styleMatchup: calculateStyleMatchup(fighter1, fighter2),
    ageWear: calculateAgeWear(fighter1),
  };

  const f2Factors: CombatScoreFactors = {
    momentum: calculateMomentum(fighter2),
    victoryMethod: calculateVictoryMethod(fighter2),
    lossMethod: calculateLossMethod(fighter2),
    durability: calculateDurability(fighter2),
    styleMatchup: calculateStyleMatchup(fighter2, fighter1),
    ageWear: calculateAgeWear(fighter2),
  };

  // Calculate total scores
  const f1Score = Object.values(f1Factors).reduce((a, b) => a + b, 0);
  const f2Score = Object.values(f2Factors).reduce((a, b) => a + b, 0);

  // Normalize to 0-100 scale (max possible is ~62, min is ~-62)
  const normalizeScore = (score: number) => Math.round(((score + 62) / 124) * 100);

  const f1Normalized = normalizeScore(f1Score);
  const f2Normalized = normalizeScore(f2Score);

  // Determine winner
  const winner = f1Score >= f2Score ? fighter1 : fighter2;
  const loser = f1Score >= f2Score ? fighter2 : fighter1;
  const winnerFactors = f1Score >= f2Score ? f1Factors : f2Factors;
  const winnerScore = Math.max(f1Normalized, f2Normalized);

  // Calculate confidence based on score differential
  const differential = Math.abs(f1Score - f2Score);
  const confidence = Math.min(95, 50 + differential * 2);

  return {
    id: `${sport}-${Date.now()}`,
    type: 'COMBAT_READ',
    sport,
    eventName,
    eventDate,
    fighter1,
    fighter2,
    winner: winner.name,
    combatScore: winnerScore,
    confidence: Math.round(confidence),
    factors: winnerFactors,
    likelyFinish: predictLikelyFinish(winner, loser),
    reasoning: generateReasoning(winner, loser, winnerFactors),
    createdAt: new Date().toISOString(),
    hasMarket: false, // CIE doesn't check market
  };
}
