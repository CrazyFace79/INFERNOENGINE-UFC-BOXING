/**
 * INFERNO DECISION ENGINE v2.0
 * 
 * Core decision logic for the Decision Analytics Platform.
 * Calculates final system decisions: APOSTAR, OBSERVAR, NO_TOCAR
 */

export type DecisionState = 'APOSTAR' | 'OBSERVAR' | 'NO_TOCAR';

export interface MarketTrap {
  type: 'FAVORITO_INFLADO' | 'STEAM_FALSO' | 'MOVIMIENTO_SOSPECHOSO' | 'CUOTA_ANZUELO';
  severity: 'warning' | 'critical';
  explanation: string;
  movementPercent?: number;
}

export interface DecisionInput {
  cieScore: number;
  confidence: number;
  dataConfidence: 'HIGH' | 'MEDIUM' | 'LOW';
  edge: number | null;
  ev: number | null;
  kelly: number | null;
  bestOdds: number | null;
  openingOdds?: number | null;
  bookmakerCount: number;
  pinnacleIncluded: boolean;
  userRiskScore?: number;
  userDailyExposure?: number;
}

export interface DecisionOutput {
  decision: DecisionState;
  reason: string;
  reasons: string[];
  discardedReasons: string[];
  marketTrap: MarketTrap | null;
  edgePostMarket: number | null;
  oddsVolatility: number | null;
  canExport: boolean;
  showBetCTA: boolean;
}

// Thresholds for decision making
const THRESHOLDS = {
  // CIE Score thresholds
  CIE_MIN_APOSTAR: 72,
  CIE_MIN_OBSERVAR: 55,
  
  // Edge thresholds
  EDGE_MIN_APOSTAR: 5.0,
  EDGE_MIN_OBSERVAR: 2.0,
  
  // EV thresholds
  EV_MIN_APOSTAR: 6.0,
  EV_MIN_OBSERVAR: 3.0,
  
  // Kelly thresholds
  KELLY_MIN: 0.5,
  
  // Bookmaker requirements
  MIN_BOOKMAKERS_APOSTAR: 3,
  
  // Odds movement (trap detection)
  ODDS_MOVEMENT_SUSPICIOUS: 15, // 15% movement
  ODDS_MOVEMENT_CRITICAL: 25,   // 25% movement
  
  // User risk thresholds
  MAX_DAILY_RISK_SCORE: 80,
  MAX_DAILY_EXPOSURE: 10, // units
};

/**
 * Detect market traps based on odds movement and patterns
 */
export function detectMarketTrap(
  currentOdds: number | null,
  openingOdds: number | null,
  cieScore: number,
  edge: number | null,
  bookmakerCount: number
): MarketTrap | null {
  if (!currentOdds || !openingOdds) return null;
  
  const movement = ((openingOdds - currentOdds) / openingOdds) * 100;
  const absMovement = Math.abs(movement);
  
  // FAVORITO INFLADO: Favorite odds dropping significantly but edge is low/negative
  if (currentOdds < openingOdds && absMovement > 10 && (edge === null || edge < 3)) {
    return {
      type: 'FAVORITO_INFLADO',
      severity: absMovement > 20 ? 'critical' : 'warning',
      explanation: `Cuota del favorito ha bajado ${absMovement.toFixed(1)}% pero el edge real es ${edge?.toFixed(1) ?? 'N/D'}%`,
      movementPercent: movement,
    };
  }
  
  // STEAM FALSO: Sharp movement but low bookmaker consensus
  if (absMovement > THRESHOLDS.ODDS_MOVEMENT_SUSPICIOUS && bookmakerCount < 3) {
    return {
      type: 'STEAM_FALSO',
      severity: 'warning',
      explanation: `Movimiento de ${absMovement.toFixed(1)}% con solo ${bookmakerCount} casas reportando`,
      movementPercent: movement,
    };
  }
  
  // MOVIMIENTO SOSPECHOSO: High movement that contradicts CIE analysis
  if (absMovement > THRESHOLDS.ODDS_MOVEMENT_CRITICAL && cieScore < 65) {
    return {
      type: 'MOVIMIENTO_SOSPECHOSO',
      severity: 'critical',
      explanation: `Movimiento extremo de ${absMovement.toFixed(1)}% contradice análisis CIE (${cieScore}/120)`,
      movementPercent: movement,
    };
  }
  
  // CUOTA ANZUELO: Very attractive odds on underdog with weak fundamentals
  if (currentOdds > 2.5 && currentOdds < openingOdds * 0.85 && cieScore < 60) {
    return {
      type: 'CUOTA_ANZUELO',
      severity: 'warning',
      explanation: `Cuota atractiva (${currentOdds.toFixed(2)}) en underdog con fundamentos débiles`,
      movementPercent: movement,
    };
  }
  
  return null;
}

/**
 * Calculate odds volatility
 */
function calculateOddsVolatility(
  currentOdds: number | null,
  openingOdds: number | null
): number | null {
  if (!currentOdds || !openingOdds) return null;
  return Math.abs(((currentOdds - openingOdds) / openingOdds) * 100);
}

/**
 * Main decision calculation function
 */
export function calculateDecision(input: DecisionInput): DecisionOutput {
  const discardedReasons: string[] = [];
  const reasons: string[] = [];
  let decision: DecisionState = 'OBSERVAR';
  let primaryReason = '';
  
  // Detect market trap first
  const marketTrap = detectMarketTrap(
    input.bestOdds,
    input.openingOdds ?? null,
    input.cieScore,
    input.edge,
    input.bookmakerCount
  );
  
  const oddsVolatility = calculateOddsVolatility(input.bestOdds, input.openingOdds ?? null);
  
  // If critical market trap detected, force NO_TOCAR
  if (marketTrap?.severity === 'critical') {
    return {
      decision: 'NO_TOCAR',
      reason: marketTrap.explanation,
      reasons: [marketTrap.explanation],
      discardedReasons: ['Trampa de mercado detectada'],
      marketTrap,
      edgePostMarket: input.edge,
      oddsVolatility,
      canExport: false,
      showBetCTA: false,
    };
  }
  
  // Check data confidence
  if (input.dataConfidence === 'LOW') {
    discardedReasons.push('Datos insuficientes para análisis fiable');
    decision = 'NO_TOCAR';
    primaryReason = 'Datos insuficientes para análisis fiable';
  }
  
  // Check CIE score
  if (input.cieScore < THRESHOLDS.CIE_MIN_OBSERVAR) {
    discardedReasons.push(`CIE score bajo (${input.cieScore}/120)`);
    if (decision !== 'NO_TOCAR') {
      decision = 'NO_TOCAR';
      primaryReason = `Combat Score insuficiente (${input.cieScore}/120)`;
    }
  } else if (input.cieScore < THRESHOLDS.CIE_MIN_APOSTAR) {
    if (decision !== 'NO_TOCAR') {
      reasons.push(`CIE score moderado (${input.cieScore}/120)`);
    }
  } else {
    reasons.push(`CIE score sólido (${input.cieScore}/120)`);
  }
  
  // Check edge
  if (input.edge === null) {
    discardedReasons.push('Sin mercado disponible');
    if (decision !== 'NO_TOCAR') {
      decision = 'OBSERVAR';
      primaryReason = primaryReason || 'Sin mercado disponible para evaluar edge';
    }
  } else if (input.edge < THRESHOLDS.EDGE_MIN_OBSERVAR) {
    discardedReasons.push(`Edge insuficiente (${input.edge.toFixed(1)}%)`);
    if (decision !== 'NO_TOCAR') {
      decision = 'NO_TOCAR';
      primaryReason = primaryReason || `Edge negativo o insuficiente (${input.edge.toFixed(1)}%)`;
    }
  } else if (input.edge < THRESHOLDS.EDGE_MIN_APOSTAR) {
    if (decision !== 'NO_TOCAR') {
      reasons.push(`Edge moderado (${input.edge.toFixed(1)}%)`);
    }
  } else {
    reasons.push(`Edge favorable (${input.edge.toFixed(1)}%)`);
  }
  
  // Check EV
  if (input.ev !== null) {
    if (input.ev < THRESHOLDS.EV_MIN_OBSERVAR) {
      discardedReasons.push(`EV bajo (${input.ev.toFixed(1)}%)`);
    } else if (input.ev >= THRESHOLDS.EV_MIN_APOSTAR) {
      reasons.push(`EV atractivo (${input.ev.toFixed(1)}%)`);
    }
  }
  
  // Check Kelly
  if (input.kelly !== null && input.kelly < THRESHOLDS.KELLY_MIN) {
    discardedReasons.push(`Kelly insuficiente (${input.kelly.toFixed(2)}%)`);
  }
  
  // Check bookmaker coverage
  if (input.bookmakerCount < THRESHOLDS.MIN_BOOKMAKERS_APOSTAR) {
    discardedReasons.push(`Pocas casas de apuestas (${input.bookmakerCount})`);
  } else if (input.pinnacleIncluded) {
    reasons.push('Pinnacle incluido en análisis');
  }
  
  // Check user risk
  if (input.userRiskScore && input.userRiskScore > THRESHOLDS.MAX_DAILY_RISK_SCORE) {
    discardedReasons.push('Riesgo diario excedido');
    if (decision !== 'NO_TOCAR') {
      decision = 'OBSERVAR';
      primaryReason = primaryReason || 'Riesgo diario del usuario excedido';
    }
  }
  
  if (input.userDailyExposure && input.userDailyExposure > THRESHOLDS.MAX_DAILY_EXPOSURE) {
    discardedReasons.push('Exposición diaria máxima alcanzada');
  }
  
  // Market trap warning (non-critical) - flag for later processing
  const hasMarketTrapWarning = marketTrap?.severity === 'warning';
  if (hasMarketTrapWarning) {
    discardedReasons.push(marketTrap!.explanation);
  }
  
  // Final decision calculation
  if (decision !== 'NO_TOCAR' && discardedReasons.length === 0) {
    const passesAllCriteria = 
      input.cieScore >= THRESHOLDS.CIE_MIN_APOSTAR &&
      input.edge !== null && input.edge >= THRESHOLDS.EDGE_MIN_APOSTAR &&
      input.ev !== null && input.ev >= THRESHOLDS.EV_MIN_APOSTAR &&
      input.bookmakerCount >= THRESHOLDS.MIN_BOOKMAKERS_APOSTAR &&
      input.dataConfidence !== 'LOW' &&
      !marketTrap;
    
    if (passesAllCriteria) {
      decision = 'APOSTAR';
      primaryReason = `Edge confirmado (${input.edge?.toFixed(1)}%) con fundamentos sólidos`;
    }
  }
  
  // Downgrade APOSTAR to OBSERVAR if market trap warning exists
  if (decision === 'APOSTAR' && hasMarketTrapWarning) {
    decision = 'OBSERVAR';
    primaryReason = marketTrap!.explanation;
  }
  
  // Default to OBSERVAR if not already decided
  if (decision !== 'APOSTAR' && decision !== 'NO_TOCAR') {
    primaryReason = primaryReason || 'Criterios parcialmente cumplidos';
  }
  
  // Set final reason if not set
  if (!primaryReason) {
    if (decision === 'APOSTAR') {
      primaryReason = 'Todos los criterios cumplidos';
    } else if (decision === 'OBSERVAR') {
      primaryReason = 'Análisis pendiente de confirmación';
    } else {
      primaryReason = 'No cumple criterios mínimos';
    }
  }
  
  return {
    decision,
    reason: primaryReason,
    reasons,
    discardedReasons,
    marketTrap,
    edgePostMarket: input.edge,
    oddsVolatility,
    canExport: decision === 'APOSTAR',
    showBetCTA: decision === 'APOSTAR',
  };
}

/**
 * Authority microcopy phrases
 */
export const AUTHORITY_PHRASES = {
  NO_EDGE: 'El mercado ya ha reaccionado',
  HIGH_PROB_LOW_VALUE: 'Alta probabilidad ≠ buena apuesta',
  NO_STATISTICAL_EDGE: 'Este evento no ofrece ventaja estadística',
  MARKET_EFFICIENT: 'Mercado ya eficiente',
  DATA_INSUFFICIENT: 'Datos insuficientes para decisión',
  RISK_EXCEEDED: 'Límite de riesgo alcanzado',
  TRAP_DETECTED: 'Señal de trampa de mercado detectada',
  VOLATILITY_HIGH: 'Volatilidad de cuotas excesiva',
  DEFENSIVE_DAY: 'Hoy el sistema NO recomienda apostar. No apostar también es una decisión.',
};

/**
 * Get discarded reason text
 */
export function getDiscardedReasonText(reason: string): string {
  const reasonMap: Record<string, string> = {
    'edge_evaporated': 'Edge evaporado',
    'data_inconsistent': 'Datos inconsistentes',
    'market_efficient': 'Mercado ya eficiente',
    'low_confidence': 'Confianza insuficiente',
    'trap_detected': 'Trampa de mercado',
    'risk_exceeded': 'Riesgo excedido',
  };
  return reasonMap[reason] || reason;
}
