/**
 * COMBINATION ENGINE v1.0
 * 
 * Generates optimal parlay/accumulator combinations based on system picks.
 * Produces both aggressive (high-reward) and conservative (safe) combinations.
 */

export interface CombinationPick {
  fightId: string;
  fighterName: string;
  odds: number;
  cieScore: number;
  edge: number;
  ev: number;
  confidence: number;
  dataConfidence: 'HIGH' | 'MEDIUM' | 'LOW';
  pickType: 'KILL_SHOT' | 'VALUE_PLAY';
  weightClass?: string;
  eventName?: string;
}

export interface Combination {
  id: string;
  type: 'AGGRESSIVE' | 'BALANCED' | 'CONSERVATIVE';
  picks: CombinationPick[];
  combinedOdds: number;
  combinedProbability: number;
  expectedValue: number;
  riskScore: number;
  confidenceScore: number;
  suggestedStake: number; // in units
  potentialReturn: number; // per 1 unit
  reasoning: string[];
}

export interface CombinationEngineOutput {
  aggressiveCombos: Combination[];
  balancedCombos: Combination[];
  conservativeCombos: Combination[];
  bestOverall: Combination | null;
  totalPicksAnalyzed: number;
  qualifyingPicks: number;
}

// Thresholds for combination generation
const THRESHOLDS = {
  // Minimum requirements for picks to enter combinations
  MIN_CIE_SCORE: 65,
  MIN_EDGE: 3.0,
  MIN_EV: 4.0,
  MIN_CONFIDENCE: 0.6,
  
  // Combination size limits by type
  AGGRESSIVE_SIZE: { min: 3, max: 5 },
  BALANCED_SIZE: { min: 2, max: 4 },
  CONSERVATIVE_SIZE: { min: 2, max: 3 },
  
  // Quality thresholds by type
  AGGRESSIVE_MIN_COMBINED_ODDS: 4.0,
  BALANCED_MIN_COMBINED_PROB: 0.25,
  CONSERVATIVE_MIN_COMBINED_PROB: 0.40,
  
  // Stake suggestions (% of bankroll)
  AGGRESSIVE_STAKE: 0.5,
  BALANCED_STAKE: 1.0,
  CONSERVATIVE_STAKE: 2.0,
};

/**
 * Convert American odds to decimal
 */
function americanToDecimal(american: number): number {
  if (american > 0) {
    return (american / 100) + 1;
  }
  return (100 / Math.abs(american)) + 1;
}

/**
 * Calculate implied probability from American odds
 */
function impliedProbability(american: number): number {
  if (american > 0) {
    return 100 / (american + 100);
  }
  return Math.abs(american) / (Math.abs(american) + 100);
}

/**
 * Calculate combined odds for a parlay
 */
function calculateCombinedOdds(picks: CombinationPick[]): number {
  const decimalOdds = picks.map(p => americanToDecimal(p.odds));
  return decimalOdds.reduce((acc, odds) => acc * odds, 1);
}

/**
 * Calculate combined probability (assuming independence)
 */
function calculateCombinedProbability(picks: CombinationPick[]): number {
  // Use CIE-based probability adjusted by edge
  const probabilities = picks.map(p => {
    const baseProb = (p.cieScore / 120) * 0.7 + (p.confidence * 0.3);
    const edgeAdjustment = 1 + (p.edge / 100);
    return Math.min(baseProb * edgeAdjustment, 0.95);
  });
  return probabilities.reduce((acc, prob) => acc * prob, 1);
}

/**
 * Calculate expected value for a combination
 */
function calculateCombinationEV(combinedOdds: number, combinedProb: number): number {
  const potentialProfit = combinedOdds - 1;
  return (potentialProfit * combinedProb) - (1 - combinedProb);
}

/**
 * Calculate risk score (0-100, higher = riskier)
 */
function calculateRiskScore(picks: CombinationPick[]): number {
  const avgConfidence = picks.reduce((acc, p) => acc + p.confidence, 0) / picks.length;
  const avgDataConfidence = picks.filter(p => p.dataConfidence === 'HIGH').length / picks.length;
  const sizeRisk = Math.min(picks.length * 15, 60);
  
  const confidenceScore = (1 - avgConfidence) * 40;
  const dataScore = (1 - avgDataConfidence) * 20;
  
  return Math.min(100, sizeRisk + confidenceScore + dataScore);
}

/**
 * Calculate confidence score (0-100)
 */
function calculateConfidenceScore(picks: CombinationPick[]): number {
  const avgCIE = picks.reduce((acc, p) => acc + p.cieScore, 0) / picks.length;
  const avgEdge = picks.reduce((acc, p) => acc + p.edge, 0) / picks.length;
  const killShotRatio = picks.filter(p => p.pickType === 'KILL_SHOT').length / picks.length;
  const highDataRatio = picks.filter(p => p.dataConfidence === 'HIGH').length / picks.length;
  
  const cieScore = (avgCIE / 120) * 30;
  const edgeScore = Math.min(avgEdge / 10, 1) * 25;
  const typeScore = killShotRatio * 25;
  const dataScore = highDataRatio * 20;
  
  return Math.round(cieScore + edgeScore + typeScore + dataScore);
}

/**
 * Generate reasoning for a combination
 */
function generateReasoning(picks: CombinationPick[], type: Combination['type']): string[] {
  const reasons: string[] = [];
  
  const avgCIE = picks.reduce((acc, p) => acc + p.cieScore, 0) / picks.length;
  const avgEdge = picks.reduce((acc, p) => acc + p.edge, 0) / picks.length;
  const killShots = picks.filter(p => p.pickType === 'KILL_SHOT').length;
  const highData = picks.filter(p => p.dataConfidence === 'HIGH').length;
  
  reasons.push(`${picks.length} picks con CIE promedio ${avgCIE.toFixed(0)}/120`);
  
  if (avgEdge > 6) {
    reasons.push(`Edge promedio alto: ${avgEdge.toFixed(1)}%`);
  } else if (avgEdge > 3) {
    reasons.push(`Edge promedio moderado: ${avgEdge.toFixed(1)}%`);
  }
  
  if (killShots > 0) {
    reasons.push(`${killShots} KILL SHOT${killShots > 1 ? 's' : ''} incluido${killShots > 1 ? 's' : ''}`);
  }
  
  if (highData === picks.length) {
    reasons.push('✓ Todos los picks con datos verificados');
  } else if (highData > 0) {
    reasons.push(`${highData}/${picks.length} picks con datos verificados`);
  }
  
  if (type === 'AGGRESSIVE') {
    reasons.push('⚡ Combinación de alto riesgo/recompensa');
  } else if (type === 'CONSERVATIVE') {
    reasons.push('🛡️ Combinación conservadora con alta probabilidad');
  }
  
  return reasons;
}

/**
 * Generate all valid combinations of a given size
 */
function* generateCombinations<T>(array: T[], size: number): Generator<T[]> {
  if (size === 1) {
    for (const item of array) {
      yield [item];
    }
    return;
  }
  
  for (let i = 0; i <= array.length - size; i++) {
    const first = array[i];
    for (const rest of generateCombinations(array.slice(i + 1), size - 1)) {
      yield [first, ...rest];
    }
  }
}

/**
 * Create a combination object from picks
 */
function createCombination(
  picks: CombinationPick[],
  type: Combination['type'],
  index: number
): Combination {
  const combinedOdds = calculateCombinedOdds(picks);
  const combinedProbability = calculateCombinedProbability(picks);
  const expectedValue = calculateCombinationEV(combinedOdds, combinedProbability);
  const riskScore = calculateRiskScore(picks);
  const confidenceScore = calculateConfidenceScore(picks);
  
  let suggestedStake: number;
  switch (type) {
    case 'AGGRESSIVE':
      suggestedStake = THRESHOLDS.AGGRESSIVE_STAKE;
      break;
    case 'BALANCED':
      suggestedStake = THRESHOLDS.BALANCED_STAKE;
      break;
    default:
      suggestedStake = THRESHOLDS.CONSERVATIVE_STAKE;
  }
  
  return {
    id: `${type.toLowerCase()}-${index}`,
    type,
    picks,
    combinedOdds,
    combinedProbability,
    expectedValue,
    riskScore,
    confidenceScore,
    suggestedStake,
    potentialReturn: combinedOdds,
    reasoning: generateReasoning(picks, type),
  };
}

/**
 * Filter and sort qualifying picks
 */
function filterQualifyingPicks(picks: CombinationPick[]): CombinationPick[] {
  return picks
    .filter(p => 
      p.cieScore >= THRESHOLDS.MIN_CIE_SCORE &&
      p.edge >= THRESHOLDS.MIN_EDGE &&
      p.ev >= THRESHOLDS.MIN_EV &&
      p.confidence >= THRESHOLDS.MIN_CONFIDENCE
    )
    .sort((a, b) => {
      // Sort by composite score: CIE + edge + confidence
      const scoreA = (a.cieScore / 120) * 0.4 + (a.edge / 15) * 0.3 + a.confidence * 0.3;
      const scoreB = (b.cieScore / 120) * 0.4 + (b.edge / 15) * 0.3 + b.confidence * 0.3;
      return scoreB - scoreA;
    });
}

/**
 * Generate aggressive combinations (high risk, high reward)
 */
function generateAggressiveCombos(picks: CombinationPick[]): Combination[] {
  const combos: Combination[] = [];
  const { min, max } = THRESHOLDS.AGGRESSIVE_SIZE;
  
  for (let size = min; size <= Math.min(max, picks.length); size++) {
    let index = 0;
    for (const combo of generateCombinations(picks, size)) {
      const combinedOdds = calculateCombinedOdds(combo);
      
      // Only include if meets aggressive criteria
      if (combinedOdds >= THRESHOLDS.AGGRESSIVE_MIN_COMBINED_ODDS) {
        combos.push(createCombination(combo, 'AGGRESSIVE', index++));
      }
    }
  }
  
  // Sort by EV and take top 3
  return combos
    .sort((a, b) => b.expectedValue - a.expectedValue)
    .slice(0, 3);
}

/**
 * Generate balanced combinations
 */
function generateBalancedCombos(picks: CombinationPick[]): Combination[] {
  const combos: Combination[] = [];
  const { min, max } = THRESHOLDS.BALANCED_SIZE;
  
  for (let size = min; size <= Math.min(max, picks.length); size++) {
    let index = 0;
    for (const combo of generateCombinations(picks, size)) {
      const combinedProb = calculateCombinedProbability(combo);
      
      // Include if probability is reasonable
      if (combinedProb >= THRESHOLDS.BALANCED_MIN_COMBINED_PROB) {
        combos.push(createCombination(combo, 'BALANCED', index++));
      }
    }
  }
  
  // Sort by balance of EV and confidence, take top 3
  return combos
    .sort((a, b) => {
      const scoreA = a.expectedValue * 0.5 + (a.confidenceScore / 100) * 0.5;
      const scoreB = b.expectedValue * 0.5 + (b.confidenceScore / 100) * 0.5;
      return scoreB - scoreA;
    })
    .slice(0, 3);
}

/**
 * Generate conservative combinations (high probability)
 */
function generateConservativeCombos(picks: CombinationPick[]): Combination[] {
  const combos: Combination[] = [];
  const { min, max } = THRESHOLDS.CONSERVATIVE_SIZE;
  
  // Filter to only highest quality picks
  const topPicks = picks.filter(p => 
    p.cieScore >= 75 && 
    p.dataConfidence === 'HIGH'
  );
  
  const picksToUse = topPicks.length >= 2 ? topPicks : picks.slice(0, 4);
  
  for (let size = min; size <= Math.min(max, picksToUse.length); size++) {
    let index = 0;
    for (const combo of generateCombinations(picksToUse, size)) {
      const combinedProb = calculateCombinedProbability(combo);
      
      // Only include high probability combos
      if (combinedProb >= THRESHOLDS.CONSERVATIVE_MIN_COMBINED_PROB) {
        combos.push(createCombination(combo, 'CONSERVATIVE', index++));
      }
    }
  }
  
  // Sort by probability and take top 3
  return combos
    .sort((a, b) => b.combinedProbability - a.combinedProbability)
    .slice(0, 3);
}

/**
 * Main entry point: generate all optimal combinations
 */
export function generateOptimalCombinations(
  allPicks: CombinationPick[]
): CombinationEngineOutput {
  const qualifyingPicks = filterQualifyingPicks(allPicks);
  
  if (qualifyingPicks.length < 2) {
    return {
      aggressiveCombos: [],
      balancedCombos: [],
      conservativeCombos: [],
      bestOverall: null,
      totalPicksAnalyzed: allPicks.length,
      qualifyingPicks: qualifyingPicks.length,
    };
  }
  
  const aggressiveCombos = generateAggressiveCombos(qualifyingPicks);
  const balancedCombos = generateBalancedCombos(qualifyingPicks);
  const conservativeCombos = generateConservativeCombos(qualifyingPicks);
  
  // Find best overall (highest positive EV with confidence > 50)
  const allCombos = [...aggressiveCombos, ...balancedCombos, ...conservativeCombos];
  const bestOverall = allCombos
    .filter(c => c.expectedValue > 0 && c.confidenceScore >= 50)
    .sort((a, b) => {
      // Composite score: EV * confidence
      const scoreA = a.expectedValue * (a.confidenceScore / 100);
      const scoreB = b.expectedValue * (b.confidenceScore / 100);
      return scoreB - scoreA;
    })[0] || null;
  
  return {
    aggressiveCombos,
    balancedCombos,
    conservativeCombos,
    bestOverall,
    totalPicksAnalyzed: allPicks.length,
    qualifyingPicks: qualifyingPicks.length,
  };
}

/**
 * Format combination for display
 */
export function formatCombinationDisplay(combo: Combination): {
  title: string;
  badge: string;
  badgeClass: string;
} {
  const typeConfig = {
    AGGRESSIVE: {
      title: '🔥 Parlay Agresivo',
      badge: 'ALTO RIESGO',
      badgeClass: 'bg-destructive/15 text-destructive',
    },
    BALANCED: {
      title: '⚖️ Combinada Equilibrada',
      badge: 'RIESGO MEDIO',
      badgeClass: 'bg-warning/15 text-warning',
    },
    CONSERVATIVE: {
      title: '🛡️ Acumulador Seguro',
      badge: 'BAJO RIESGO',
      badgeClass: 'bg-success/15 text-success',
    },
  };
  
  return typeConfig[combo.type];
}
