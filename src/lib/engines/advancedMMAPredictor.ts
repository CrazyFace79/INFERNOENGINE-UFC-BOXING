/**
 * ADVANCED MMA PREDICTION ENGINE v1.0
 * 
 * Técnicas probadas de predicción MMA:
 * 1. Elo Rating System (adaptado a MMA)
 * 2. Recent Form Weighting (últimas peleas pesan más)
 * 3. Activity Factor (ring rust detection)
 * 4. Finish Rate Differential
 * 5. Experience Advantage
 * 6. Stylistic DNA Matching
 */

export interface FighterData {
  id: string;
  name: string;
  wins: number;
  losses: number;
  draws: number;
  winsKO: number;
  winsSub: number;
  winsDec: number;
  lossesKO: number;
  lossesSub: number;
  lossesDec: number;
  streak: number;
  age: number | null;
  lastFightDate?: string; // ISO date
  recentOpponentQuality?: number; // 0-100
}

export interface PredictionFactors {
  eloRating: number;           // 1000-2000+ scale
  recentFormScore: number;     // 0-100
  activityScore: number;       // 0-100 (lower = ring rust)
  finishingThreat: number;     // 0-100
  durabilityScore: number;     // 0-100
  experienceEdge: number;      // -50 to +50
  styleAdvantage: number;      // 0-100
  primeWindowScore: number;    // 0-100
}

export interface AdvancedPrediction {
  predictedWinner: string;
  predictedWinnerId: string;
  winProbability: number;      // 0-1
  confidence: 'VERY_HIGH' | 'HIGH' | 'MEDIUM' | 'LOW' | 'COIN_FLIP';
  keyFactors: string[];
  riskFlags: string[];
  likelyMethod: 'KO/TKO' | 'SUBMISSION' | 'DECISION' | 'ANY';
  likelyRound: string;
  f1Factors: PredictionFactors;
  f2Factors: PredictionFactors;
  edgeBreakdown: {
    factor: string;
    advantage: string;
    impact: number;
  }[];
}

// ============= ELO RATING SYSTEM =============

const BASE_ELO = 1500;
const K_FACTOR = 32;

/**
 * Calculate base Elo from record
 * Ajustado para MMA donde el récord es muy indicativo
 */
function calculateBaseElo(fighter: FighterData): number {
  const totalFights = fighter.wins + fighter.losses + fighter.draws;
  if (totalFights === 0) return BASE_ELO;
  
  const winRate = fighter.wins / totalFights;
  
  // Bonus por victorias de calidad (finishes)
  const finishBonus = ((fighter.winsKO + fighter.winsSub) / Math.max(1, fighter.wins)) * 100;
  
  // Penalty por derrotas por finish
  const finishPenalty = ((fighter.lossesKO + fighter.lossesSub) / Math.max(1, fighter.losses)) * 50;
  
  // Streak bonus/penalty
  const streakImpact = fighter.streak * 15;
  
  // Calculate Elo
  let elo = BASE_ELO;
  elo += (winRate - 0.5) * 400; // Win rate moves Elo
  elo += finishBonus;           // Finish rate bonus
  elo -= finishPenalty;         // Finish vulnerability penalty
  elo += streakImpact;          // Current momentum
  
  // Experience bonus (more fights = more reliable rating)
  if (totalFights >= 20) elo += 50;
  else if (totalFights >= 10) elo += 25;
  
  return Math.round(Math.max(1000, Math.min(2200, elo)));
}

/**
 * Calculate win probability from Elo ratings
 */
function eloWinProbability(eloA: number, eloB: number): number {
  const expectedA = 1 / (1 + Math.pow(10, (eloB - eloA) / 400));
  return expectedA;
}

// ============= RECENT FORM ANALYSIS =============

/**
 * Calculate recent form score based on streak and pattern
 * Las últimas peleas pesan más que el récord histórico
 */
function calculateRecentForm(fighter: FighterData): number {
  const streak = fighter.streak;
  
  // Streak-based scoring (muy importante en MMA)
  if (streak >= 5) return 95;
  if (streak >= 4) return 88;
  if (streak >= 3) return 80;
  if (streak >= 2) return 72;
  if (streak >= 1) return 65;
  if (streak === 0) return 50;
  if (streak >= -1) return 40;
  if (streak >= -2) return 30;
  if (streak >= -3) return 20;
  return 10;
}

// ============= ACTIVITY FACTOR (RING RUST) =============

/**
 * Calculate activity score
 * Fighters inactive >12 months show ring rust
 */
function calculateActivityScore(fighter: FighterData): number {
  if (!fighter.lastFightDate) return 70; // Unknown, assume average
  
  const lastFight = new Date(fighter.lastFightDate);
  const now = new Date();
  const monthsInactive = (now.getTime() - lastFight.getTime()) / (1000 * 60 * 60 * 24 * 30);
  
  if (monthsInactive <= 4) return 100;    // Very active
  if (monthsInactive <= 8) return 90;     // Active
  if (monthsInactive <= 12) return 75;    // Slight rust
  if (monthsInactive <= 18) return 60;    // Ring rust likely
  if (monthsInactive <= 24) return 45;    // Significant rust
  return 30;                               // Major concern
}

// ============= FINISHING THREAT =============

/**
 * Calculate how dangerous a finisher the fighter is
 */
function calculateFinishingThreat(fighter: FighterData): number {
  if (fighter.wins === 0) return 50;
  
  const finishRate = (fighter.winsKO + fighter.winsSub) / fighter.wins;
  const koRate = fighter.winsKO / fighter.wins;
  const subRate = fighter.winsSub / fighter.wins;
  
  // Base score from finish rate
  let score = finishRate * 80;
  
  // Bonus for high KO rate (más valorado en MMA)
  if (koRate >= 0.5) score += 15;
  else if (koRate >= 0.3) score += 8;
  
  // Bonus for submission threat
  if (subRate >= 0.4) score += 12;
  else if (subRate >= 0.25) score += 6;
  
  return Math.min(100, Math.round(score));
}

// ============= DURABILITY SCORE =============

/**
 * Calculate chin/durability
 */
function calculateDurability(fighter: FighterData): number {
  const totalFights = fighter.wins + fighter.losses;
  if (totalFights === 0) return 70;
  
  // Never finished = excellent durability
  if (fighter.lossesKO === 0 && fighter.lossesSub === 0) {
    return fighter.losses === 0 ? 100 : 95;
  }
  
  const finishedRate = (fighter.lossesKO + fighter.lossesSub) / totalFights;
  const koRate = fighter.lossesKO / totalFights;
  
  // KO losses are worse than sub losses for durability
  let score = 100 - (finishedRate * 60) - (koRate * 30);
  
  return Math.max(20, Math.min(100, Math.round(score)));
}

// ============= EXPERIENCE EDGE =============

/**
 * Calculate experience advantage
 * Returns -50 to +50 relative to opponent
 */
function calculateExperienceEdge(fighter: FighterData, opponent: FighterData): number {
  const f1Fights = fighter.wins + fighter.losses;
  const f2Fights = opponent.wins + opponent.losses;
  
  const fightDiff = f1Fights - f2Fights;
  
  // Scale to -50 to +50
  let edge = Math.max(-50, Math.min(50, fightDiff * 3));
  
  // Quality matters more than quantity past a point
  if (f1Fights >= 25 && f2Fights >= 25) {
    edge = edge * 0.5; // Both experienced, reduce edge
  }
  
  return Math.round(edge);
}

// ============= PRIME WINDOW ANALYSIS =============

/**
 * Calculate if fighter is in their prime
 * MMA prime: 27-33 years old
 */
function calculatePrimeWindow(fighter: FighterData): number {
  const age = fighter.age;
  if (!age) return 70; // Unknown age
  
  // Peak performance window
  if (age >= 27 && age <= 32) return 100;
  if (age >= 25 && age <= 34) return 90;
  if (age >= 23 && age <= 36) return 75;
  if (age >= 21 && age <= 38) return 60;
  if (age < 21) return 50; // Too young
  return 40; // Past prime
}

// ============= STYLE ADVANTAGE =============

/**
 * Calculate stylistic advantage
 * Striker vs Chin, Grappler vs Sub Vulnerability
 */
function calculateStyleAdvantage(fighter: FighterData, opponent: FighterData): number {
  if (fighter.wins === 0 || opponent.losses === 0) return 50;
  
  const fighterKORate = fighter.winsKO / fighter.wins;
  const fighterSubRate = fighter.winsSub / fighter.wins;
  
  const oppKOVuln = opponent.lossesKO / Math.max(1, opponent.losses);
  const oppSubVuln = opponent.lossesSub / Math.max(1, opponent.losses);
  
  let advantage = 50;
  
  // Striker vs weak chin
  if (fighterKORate >= 0.4 && oppKOVuln >= 0.4) {
    advantage += 25;
  } else if (fighterKORate >= 0.3 && oppKOVuln >= 0.3) {
    advantage += 15;
  }
  
  // Grappler vs sub vulnerable
  if (fighterSubRate >= 0.35 && oppSubVuln >= 0.35) {
    advantage += 20;
  } else if (fighterSubRate >= 0.25 && oppSubVuln >= 0.25) {
    advantage += 10;
  }
  
  // Penalty if opponent is dangerous finisher
  const oppFinishRate = (opponent.winsKO + opponent.winsSub) / Math.max(1, opponent.wins);
  if (oppFinishRate >= 0.6) {
    advantage -= 10;
  }
  
  return Math.max(20, Math.min(80, Math.round(advantage)));
}

// ============= LIKELY METHOD PREDICTION =============

function predictMethod(winner: FighterData, loser: FighterData): {
  method: 'KO/TKO' | 'SUBMISSION' | 'DECISION' | 'ANY';
  round: string;
} {
  if (winner.wins === 0) {
    return { method: 'ANY', round: 'Incierto' };
  }
  
  const koRate = winner.winsKO / winner.wins;
  const subRate = winner.winsSub / winner.wins;
  const decRate = winner.winsDec / winner.wins;
  
  const oppKOVuln = loser.losses > 0 ? loser.lossesKO / loser.losses : 0;
  const oppSubVuln = loser.losses > 0 ? loser.lossesSub / loser.losses : 0;
  
  // Strong KO finish prediction
  if (koRate >= 0.45 && oppKOVuln >= 0.35) {
    return { method: 'KO/TKO', round: 'R1-R2' };
  }
  if (koRate >= 0.35 && oppKOVuln >= 0.25) {
    return { method: 'KO/TKO', round: 'R1-R3' };
  }
  
  // Strong submission prediction
  if (subRate >= 0.4 && oppSubVuln >= 0.35) {
    return { method: 'SUBMISSION', round: 'R1-R2' };
  }
  if (subRate >= 0.3 && oppSubVuln >= 0.25) {
    return { method: 'SUBMISSION', round: 'R1-R3' };
  }
  
  // Decision fighter
  if (decRate >= 0.5) {
    return { method: 'DECISION', round: 'Distancia completa' };
  }
  
  // Mixed finisher
  if (koRate + subRate >= 0.5) {
    return { method: 'ANY', round: 'R1-R3' };
  }
  
  return { method: 'DECISION', round: 'Distancia probable' };
}

// ============= KEY FACTORS GENERATOR =============

function generateKeyFactors(
  winner: FighterData,
  loser: FighterData,
  wFactors: PredictionFactors,
  lFactors: PredictionFactors
): string[] {
  const factors: string[] = [];
  
  // Elo advantage
  const eloDiff = wFactors.eloRating - lFactors.eloRating;
  if (eloDiff >= 150) {
    factors.push(`📊 Rating Elo superior (+${eloDiff})`);
  } else if (eloDiff >= 75) {
    factors.push(`📈 Ligera ventaja en rating (+${eloDiff})`);
  }
  
  // Form advantage
  if (wFactors.recentFormScore - lFactors.recentFormScore >= 30) {
    factors.push(`🔥 ${winner.name} en racha de ${winner.streak}W vs ${loser.streak >= 0 ? loser.streak + 'W' : Math.abs(loser.streak) + 'L'}`);
  }
  
  // Finishing threat
  if (wFactors.finishingThreat >= 75 && lFactors.durabilityScore <= 60) {
    factors.push(`💥 Alto riesgo de KO/SUB (${winner.name} finisher vs ${loser.name} vulnerable)`);
  }
  
  // Experience
  if (wFactors.experienceEdge >= 20) {
    factors.push(`🎓 Ventaja de experiencia significativa`);
  }
  
  // Style matchup
  if (wFactors.styleAdvantage >= 65) {
    factors.push(`🎯 Matchup estilístico favorable`);
  }
  
  // Prime window
  if (wFactors.primeWindowScore >= 90 && lFactors.primeWindowScore <= 70) {
    factors.push(`⏰ ${winner.name} en prime vs ${loser.name} fuera de ventana óptima`);
  }
  
  // Activity
  if (wFactors.activityScore - lFactors.activityScore >= 30) {
    factors.push(`🏃 ${winner.name} más activo, posible ring rust para ${loser.name}`);
  }
  
  return factors.length > 0 ? factors : ['Análisis estadístico equilibrado'];
}

// ============= RISK FLAGS =============

function generateRiskFlags(
  f1: FighterData,
  f2: FighterData,
  f1Factors: PredictionFactors,
  f2Factors: PredictionFactors,
  probability: number
): string[] {
  const flags: string[] = [];
  
  // Close fight
  if (probability >= 0.45 && probability <= 0.55) {
    flags.push('⚠️ PELEA MUY CERRADA - Alto riesgo');
  }
  
  // Both finishers
  if (f1Factors.finishingThreat >= 70 && f2Factors.finishingThreat >= 70) {
    flags.push('💣 Ambos son finishers - Cualquier cosa puede pasar');
  }
  
  // Durability concerns for favorite
  if (probability > 0.5 && f1Factors.durabilityScore <= 50) {
    flags.push('🥊 Favorito con barbilla cuestionable');
  }
  
  // Ring rust
  if (f1Factors.activityScore <= 50 || f2Factors.activityScore <= 50) {
    flags.push('🕐 Inactividad prolongada detectada');
  }
  
  // Age concerns
  if (f1Factors.primeWindowScore <= 50 || f2Factors.primeWindowScore <= 50) {
    flags.push('⏳ Al menos un peleador fuera de prime');
  }
  
  // Low data
  const f1Fights = f1.wins + f1.losses;
  const f2Fights = f2.wins + f2.losses;
  if (f1Fights < 8 || f2Fights < 8) {
    flags.push('📊 Datos limitados - Predicción menos confiable');
  }
  
  return flags;
}

// ============= EDGE BREAKDOWN =============

function generateEdgeBreakdown(
  f1: FighterData,
  f2: FighterData,
  f1Factors: PredictionFactors,
  f2Factors: PredictionFactors
): { factor: string; advantage: string; impact: number }[] {
  const breakdown: { factor: string; advantage: string; impact: number }[] = [];
  
  // Elo
  const eloDiff = f1Factors.eloRating - f2Factors.eloRating;
  if (Math.abs(eloDiff) >= 25) {
    breakdown.push({
      factor: 'Rating Elo',
      advantage: eloDiff > 0 ? f1.name : f2.name,
      impact: Math.abs(eloDiff)
    });
  }
  
  // Form
  const formDiff = f1Factors.recentFormScore - f2Factors.recentFormScore;
  if (Math.abs(formDiff) >= 15) {
    breakdown.push({
      factor: 'Forma Reciente',
      advantage: formDiff > 0 ? f1.name : f2.name,
      impact: Math.abs(formDiff)
    });
  }
  
  // Finishing
  const finishDiff = f1Factors.finishingThreat - f2Factors.finishingThreat;
  if (Math.abs(finishDiff) >= 15) {
    breakdown.push({
      factor: 'Amenaza de Finish',
      advantage: finishDiff > 0 ? f1.name : f2.name,
      impact: Math.abs(finishDiff)
    });
  }
  
  // Durability
  const duraDiff = f1Factors.durabilityScore - f2Factors.durabilityScore;
  if (Math.abs(duraDiff) >= 15) {
    breakdown.push({
      factor: 'Durabilidad',
      advantage: duraDiff > 0 ? f1.name : f2.name,
      impact: Math.abs(duraDiff)
    });
  }
  
  // Style
  const styleDiff = f1Factors.styleAdvantage - f2Factors.styleAdvantage;
  if (Math.abs(styleDiff) >= 10) {
    breakdown.push({
      factor: 'Matchup Estilístico',
      advantage: styleDiff > 0 ? f1.name : f2.name,
      impact: Math.abs(styleDiff)
    });
  }
  
  // Sort by impact
  return breakdown.sort((a, b) => b.impact - a.impact);
}

// ============= MAIN PREDICTION FUNCTION =============

export function predictFight(fighter1: FighterData, fighter2: FighterData): AdvancedPrediction {
  // Calculate all factors for fighter 1
  const f1Factors: PredictionFactors = {
    eloRating: calculateBaseElo(fighter1),
    recentFormScore: calculateRecentForm(fighter1),
    activityScore: calculateActivityScore(fighter1),
    finishingThreat: calculateFinishingThreat(fighter1),
    durabilityScore: calculateDurability(fighter1),
    experienceEdge: calculateExperienceEdge(fighter1, fighter2),
    styleAdvantage: calculateStyleAdvantage(fighter1, fighter2),
    primeWindowScore: calculatePrimeWindow(fighter1),
  };
  
  // Calculate all factors for fighter 2
  const f2Factors: PredictionFactors = {
    eloRating: calculateBaseElo(fighter2),
    recentFormScore: calculateRecentForm(fighter2),
    activityScore: calculateActivityScore(fighter2),
    finishingThreat: calculateFinishingThreat(fighter2),
    durabilityScore: calculateDurability(fighter2),
    experienceEdge: calculateExperienceEdge(fighter2, fighter1),
    styleAdvantage: calculateStyleAdvantage(fighter2, fighter1),
    primeWindowScore: calculatePrimeWindow(fighter2),
  };
  
  // Calculate composite scores
  const f1Composite = 
    (f1Factors.eloRating - 1200) * 0.25 +      // Elo (25% weight)
    f1Factors.recentFormScore * 0.20 +          // Form (20% weight)
    f1Factors.finishingThreat * 0.15 +          // Finishing (15% weight)
    f1Factors.durabilityScore * 0.10 +          // Durability (10% weight)
    f1Factors.experienceEdge * 0.10 +           // Experience (10% weight)
    f1Factors.styleAdvantage * 0.10 +           // Style (10% weight)
    f1Factors.primeWindowScore * 0.05 +         // Prime (5% weight)
    f1Factors.activityScore * 0.05;             // Activity (5% weight)
  
  const f2Composite = 
    (f2Factors.eloRating - 1200) * 0.25 +
    f2Factors.recentFormScore * 0.20 +
    f2Factors.finishingThreat * 0.15 +
    f2Factors.durabilityScore * 0.10 +
    f2Factors.experienceEdge * 0.10 +
    f2Factors.styleAdvantage * 0.10 +
    f2Factors.primeWindowScore * 0.05 +
    f2Factors.activityScore * 0.05;
  
  // Calculate win probability using Elo + composite adjustment
  let winProbability = eloWinProbability(f1Factors.eloRating, f2Factors.eloRating);
  
  // Adjust by composite difference
  const compositeDiff = f1Composite - f2Composite;
  const adjustment = compositeDiff * 0.003; // Small adjustment factor
  winProbability = Math.max(0.15, Math.min(0.85, winProbability + adjustment));
  
  // Determine winner
  const f1Wins = winProbability >= 0.5;
  const winner = f1Wins ? fighter1 : fighter2;
  const loser = f1Wins ? fighter2 : fighter1;
  const wFactors = f1Wins ? f1Factors : f2Factors;
  const lFactors = f1Wins ? f2Factors : f1Factors;
  const finalProbability = f1Wins ? winProbability : 1 - winProbability;
  
  // Determine confidence
  let confidence: AdvancedPrediction['confidence'];
  if (finalProbability >= 0.72) confidence = 'VERY_HIGH';
  else if (finalProbability >= 0.62) confidence = 'HIGH';
  else if (finalProbability >= 0.55) confidence = 'MEDIUM';
  else if (finalProbability >= 0.52) confidence = 'LOW';
  else confidence = 'COIN_FLIP';
  
  // Predict method
  const { method, round } = predictMethod(winner, loser);
  
  // Generate insights
  const keyFactors = generateKeyFactors(winner, loser, wFactors, lFactors);
  const riskFlags = generateRiskFlags(fighter1, fighter2, f1Factors, f2Factors, winProbability);
  const edgeBreakdown = generateEdgeBreakdown(fighter1, fighter2, f1Factors, f2Factors);
  
  return {
    predictedWinner: winner.name,
    predictedWinnerId: winner.id,
    winProbability: Math.round(finalProbability * 100) / 100,
    confidence,
    keyFactors,
    riskFlags,
    likelyMethod: method,
    likelyRound: round,
    f1Factors,
    f2Factors,
    edgeBreakdown,
  };
}

/**
 * Convert Supabase fighter to FighterData format
 */
export function toFighterData(fighter: {
  id: string;
  name: string;
  wins_total?: number;
  losses_total?: number;
  draws?: number;
  wins_ko?: number;
  wins_sub?: number;
  wins_dec?: number;
  losses_ko?: number;
  losses_sub?: number;
  losses_dec?: number;
  streak?: number;
  age?: number | null;
}): FighterData {
  return {
    id: fighter.id,
    name: fighter.name,
    wins: fighter.wins_total || 0,
    losses: fighter.losses_total || 0,
    draws: fighter.draws || 0,
    winsKO: fighter.wins_ko || 0,
    winsSub: fighter.wins_sub || 0,
    winsDec: fighter.wins_dec || 0,
    lossesKO: fighter.losses_ko || 0,
    lossesSub: fighter.losses_sub || 0,
    lossesDec: fighter.losses_dec || 0,
    streak: fighter.streak || 0,
    age: fighter.age || null,
  };
}
