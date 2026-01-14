// COMBAT INTELLIGENCE ENGINE (CIE) — Pure fighter comparison
// NO odds, NO EV, NO implied probability, NO market data
// Works even when NO market exists

export interface FighterStats {
  id: string;
  name: string;
  nickname?: string;
  record: string;
  age: number;
  height?: string;
  reach?: string;
  stance?: string;
  winsTotal: number;
  winsKO: number;
  winsSub: number;
  winsDec: number;
  lossesTotal: number;
  lossesKO: number;
  lossesSub: number;
  lossesDec: number;
  streak: number;
  weightClass?: string;
}

export interface CombatFactors {
  momentum: number;         // -10 to +10
  victoryMethod: number;    // 0-100 (finish rate)
  lossMethod: number;       // 0-100 (how often finished)
  durability: number;       // 0-100
  styleMatchup: number;     // 0-100 (vs specific opponent)
  ageWear: number;          // 0-100 (prime vs worn)
}

export interface FighterAnalysis {
  fighter: FighterStats;
  factors: CombatFactors;
  totalScore: number;
  strengths: string[];
  weaknesses: string[];
  verdict: string;
}

export interface CombatComparison {
  fighter1Analysis: FighterAnalysis;
  fighter2Analysis: FighterAnalysis;
  predictedWinner: string;
  confidence: number;
  likelyFinish: string;
  reasoning: string[];
  conclusion: string;
  dataConfidence: 'HIGH' | 'MEDIUM' | 'LOW';
}

/**
 * Calculate momentum factor based on streak
 */
function calculateMomentum(streak: number): number {
  if (streak >= 5) return 10;
  if (streak >= 3) return 7;
  if (streak >= 1) return 4;
  if (streak === 0) return 0;
  if (streak >= -2) return -3;
  if (streak >= -4) return -6;
  return -10;
}

/**
 * Calculate victory method score (finish rate)
 */
function calculateVictoryMethod(fighter: FighterStats): number {
  if (fighter.winsTotal === 0) return 50;
  const finishRate = ((fighter.winsKO + fighter.winsSub) / fighter.winsTotal) * 100;
  return Math.min(100, Math.round(finishRate));
}

/**
 * Calculate loss method vulnerability
 */
function calculateLossMethod(fighter: FighterStats): number {
  if (fighter.lossesTotal === 0) return 100; // Never been finished
  const finishedRate = ((fighter.lossesKO + fighter.lossesSub) / fighter.lossesTotal);
  return Math.round((1 - finishedRate) * 100);
}

/**
 * Calculate durability (chin + resilience)
 */
function calculateDurability(fighter: FighterStats): number {
  if (fighter.lossesTotal === 0) return 95;
  const koRate = fighter.lossesKO / Math.max(1, fighter.winsTotal + fighter.lossesTotal);
  const durability = (1 - koRate) * 100;
  return Math.min(100, Math.round(durability));
}

/**
 * Calculate style matchup advantage
 */
function calculateStyleMatchup(fighter: FighterStats, opponent: FighterStats): number {
  // Striker vs Grappler analysis
  const fighterFinishRate = (fighter.winsKO + fighter.winsSub) / Math.max(1, fighter.winsTotal);
  const opponentFinishRate = (opponent.winsKO + opponent.winsSub) / Math.max(1, opponent.winsTotal);
  
  const fighterKORate = fighter.winsKO / Math.max(1, fighter.winsTotal);
  const opponentKOVulnerability = opponent.lossesKO / Math.max(1, opponent.lossesTotal);
  
  const fighterSubRate = fighter.winsSub / Math.max(1, fighter.winsTotal);
  const opponentSubVulnerability = opponent.lossesSub / Math.max(1, opponent.lossesTotal);

  // Calculate style advantage
  let advantage = 50; // Neutral
  
  // If fighter is a KO artist and opponent has chin issues
  if (fighterKORate > 0.4 && opponentKOVulnerability > 0.3) {
    advantage += 20;
  }
  
  // If fighter is a submission specialist and opponent has sub vulnerability
  if (fighterSubRate > 0.3 && opponentSubVulnerability > 0.3) {
    advantage += 15;
  }
  
  // If opponent is more dangerous finisher
  if (opponentFinishRate > fighterFinishRate + 0.2) {
    advantage -= 10;
  }

  return Math.min(100, Math.max(0, Math.round(advantage)));
}

/**
 * Calculate age wear factor
 */
function calculateAgeWear(fighter: FighterStats): number {
  const totalFights = fighter.winsTotal + fighter.lossesTotal;
  
  // Age factor
  let ageScore = 100;
  if (fighter.age < 25) ageScore = 85; // Still developing
  else if (fighter.age <= 30) ageScore = 100; // Prime
  else if (fighter.age <= 33) ageScore = 90; // Late prime
  else if (fighter.age <= 36) ageScore = 75; // Declining
  else ageScore = 60; // Past prime

  // Fight miles factor
  let mileageScore = 100;
  if (totalFights > 35) mileageScore = 60;
  else if (totalFights > 25) mileageScore = 75;
  else if (totalFights > 15) mileageScore = 90;

  return Math.round((ageScore + mileageScore) / 2);
}

/**
 * Generate strengths based on stats
 */
function generateStrengths(fighter: FighterStats): string[] {
  const strengths: string[] = [];
  
  if (fighter.streak >= 3) strengths.push(`Racha de ${fighter.streak} victorias`);
  if (fighter.winsKO / Math.max(1, fighter.winsTotal) > 0.5) strengths.push('Poder de KO');
  if (fighter.winsSub / Math.max(1, fighter.winsTotal) > 0.4) strengths.push('Juego de suelo peligroso');
  if (fighter.lossesKO === 0 && fighter.lossesTotal > 0) strengths.push('Nunca noqueado');
  if (fighter.age >= 27 && fighter.age <= 32) strengths.push('Edad ideal');
  
  return strengths.length > 0 ? strengths : ['Datos insuficientes'];
}

/**
 * Generate weaknesses based on stats
 */
function generateWeaknesses(fighter: FighterStats): string[] {
  const weaknesses: string[] = [];
  
  if (fighter.streak < 0) weaknesses.push(`Racha de ${Math.abs(fighter.streak)} derrotas`);
  if (fighter.lossesKO / Math.max(1, fighter.lossesTotal) > 0.5) weaknesses.push('Barbilla vulnerable');
  if (fighter.lossesSub / Math.max(1, fighter.lossesTotal) > 0.4) weaknesses.push('Vulnerable a finalizaciones');
  if (fighter.age > 36) weaknesses.push('Edad avanzada');
  if (fighter.winsTotal + fighter.lossesTotal < 10) weaknesses.push('Poca experiencia');
  
  return weaknesses.length > 0 ? weaknesses : ['Sin debilidades claras'];
}

/**
 * Predict likely finish
 */
function predictLikelyFinish(winner: FighterStats, loser: FighterStats): string {
  const winnerKORate = winner.winsKO / Math.max(1, winner.winsTotal);
  const winnerSubRate = winner.winsSub / Math.max(1, winner.winsTotal);
  const loserKOVuln = loser.lossesKO / Math.max(1, loser.lossesTotal);
  const loserSubVuln = loser.lossesSub / Math.max(1, loser.lossesTotal);

  if (winnerKORate > 0.4 && loserKOVuln > 0.3) {
    return 'KO/TKO probable (R1-R3)';
  }
  if (winnerSubRate > 0.3 && loserSubVuln > 0.3) {
    return 'Sumisión probable (R1-R3)';
  }
  if (winnerKORate + winnerSubRate > 0.6) {
    return 'Finalización probable';
  }
  return 'Decisión probable';
}

/**
 * Generate reasoning
 */
function generateReasoning(
  winner: FighterAnalysis,
  loser: FighterAnalysis
): string[] {
  const reasons: string[] = [];

  // Momentum
  if (winner.factors.momentum > loser.factors.momentum + 3) {
    reasons.push(`${winner.fighter.name} tiene mejor momento (racha ${winner.fighter.streak > 0 ? '+' : ''}${winner.fighter.streak})`);
  }

  // Style matchup
  if (winner.factors.styleMatchup > 60) {
    reasons.push(`Ventaja estilística para ${winner.fighter.name}`);
  }

  // Durability
  if (winner.factors.durability > loser.factors.durability + 15) {
    reasons.push(`${winner.fighter.name} más durable (${loser.fighter.name} vulnerable a finalizaciones)`);
  }

  // Age factor
  if (winner.factors.ageWear > loser.factors.ageWear + 15) {
    reasons.push(`${winner.fighter.name} en mejor momento de carrera`);
  }

  // Victory method
  if (winner.factors.victoryMethod > 65) {
    reasons.push(`${winner.fighter.name} tiene alto ratio de finalización`);
  }

  return reasons.length > 0 ? reasons : ['Análisis estadístico general'];
}

/**
 * MAIN CIE FUNCTION — Analyze and compare two fighters
 */
export function analyzeCombat(
  fighter1: FighterStats,
  fighter2: FighterStats
): CombatComparison {
  // Calculate factors for fighter 1
  const f1Factors: CombatFactors = {
    momentum: calculateMomentum(fighter1.streak),
    victoryMethod: calculateVictoryMethod(fighter1),
    lossMethod: calculateLossMethod(fighter1),
    durability: calculateDurability(fighter1),
    styleMatchup: calculateStyleMatchup(fighter1, fighter2),
    ageWear: calculateAgeWear(fighter1),
  };

  // Calculate factors for fighter 2
  const f2Factors: CombatFactors = {
    momentum: calculateMomentum(fighter2.streak),
    victoryMethod: calculateVictoryMethod(fighter2),
    lossMethod: calculateLossMethod(fighter2),
    durability: calculateDurability(fighter2),
    styleMatchup: calculateStyleMatchup(fighter2, fighter1),
    ageWear: calculateAgeWear(fighter2),
  };

  // Calculate total scores
  const f1Total = 
    (f1Factors.momentum * 5) +      // -50 to +50
    (f1Factors.victoryMethod * 0.2) + // 0-20
    (f1Factors.lossMethod * 0.15) +   // 0-15
    (f1Factors.durability * 0.15) +   // 0-15
    (f1Factors.styleMatchup * 0.3) +  // 0-30
    (f1Factors.ageWear * 0.2);        // 0-20

  const f2Total = 
    (f2Factors.momentum * 5) +
    (f2Factors.victoryMethod * 0.2) +
    (f2Factors.lossMethod * 0.15) +
    (f2Factors.durability * 0.15) +
    (f2Factors.styleMatchup * 0.3) +
    (f2Factors.ageWear * 0.2);

  // Normalize to 0-100
  const f1Score = Math.min(100, Math.max(0, 50 + (f1Total / 2)));
  const f2Score = Math.min(100, Math.max(0, 50 + (f2Total / 2)));

  const fighter1Analysis: FighterAnalysis = {
    fighter: fighter1,
    factors: f1Factors,
    totalScore: Math.round(f1Score),
    strengths: generateStrengths(fighter1),
    weaknesses: generateWeaknesses(fighter1),
    verdict: f1Score > f2Score ? 'FAVORITO' : f1Score < f2Score ? 'DESVENTAJA' : 'PAREJO',
  };

  const fighter2Analysis: FighterAnalysis = {
    fighter: fighter2,
    factors: f2Factors,
    totalScore: Math.round(f2Score),
    strengths: generateStrengths(fighter2),
    weaknesses: generateWeaknesses(fighter2),
    verdict: f2Score > f1Score ? 'FAVORITO' : f2Score < f1Score ? 'DESVENTAJA' : 'PAREJO',
  };

  // Determine winner
  const winner = f1Score > f2Score ? fighter1Analysis : fighter2Analysis;
  const loser = f1Score > f2Score ? fighter2Analysis : fighter1Analysis;

  // Calculate confidence
  const scoreDiff = Math.abs(f1Score - f2Score);
  let confidence = 50 + scoreDiff;
  confidence = Math.min(95, Math.max(50, confidence));

  // Data confidence
  const f1Fights = fighter1.winsTotal + fighter1.lossesTotal;
  const f2Fights = fighter2.winsTotal + fighter2.lossesTotal;
  let dataConfidence: 'HIGH' | 'MEDIUM' | 'LOW' = 'MEDIUM';
  if (f1Fights >= 15 && f2Fights >= 15) dataConfidence = 'HIGH';
  else if (f1Fights < 8 || f2Fights < 8) dataConfidence = 'LOW';

  const reasoning = generateReasoning(winner, loser);
  const likelyFinish = predictLikelyFinish(winner.fighter, loser.fighter);

  const conclusion = `${winner.fighter.name} tiene ventaja basada en análisis de combate (score ${winner.totalScore} vs ${loser.totalScore}). ${likelyFinish}.`;

  return {
    fighter1Analysis,
    fighter2Analysis,
    predictedWinner: winner.fighter.name,
    confidence: Math.round(confidence),
    likelyFinish,
    reasoning,
    conclusion,
    dataConfidence,
  };
}
