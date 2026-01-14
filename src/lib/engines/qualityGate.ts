// QUALITY GATE — Final filter before any pick is shown as bettable
// EV alto ≠ pick válido — Must pass ALL checks

export interface QualityGateContext {
  minEV: number;       // Minimum EV required
  minOdds: number;     // Minimum odds required (decimal)
  minScore: number;    // Minimum combat score required
}

export interface QualityCheckInput {
  ev: number;
  odds: number;        // Decimal odds
  score: number;       // Combat score (0-100)
  volatility: 'LOW' | 'MEDIUM' | 'HIGH';
  sameEventCount: number;
  isLateSteam: boolean;
  pinnacleIncluded: boolean;
  bookmakerCount: number;
}

export interface QualityGateResult {
  passed: boolean;
  reason: string;
  blockedBy?: string;
}

/**
 * QUALITY GATE
 * Filters picks BEFORE showing them as bettable
 * EV alto ≠ pick válido
 */
export function qualityGate(
  input: QualityCheckInput,
  context: QualityGateContext
): QualityGateResult {
  // Check EV
  if (input.ev < context.minEV) {
    return {
      passed: false,
      reason: `EV insuficiente: ${(input.ev * 100).toFixed(1)}% < ${(context.minEV * 100).toFixed(1)}% mínimo`,
      blockedBy: 'EV_INSUFFICIENT',
    };
  }

  // Check odds
  if (input.odds < context.minOdds) {
    return {
      passed: false,
      reason: `Cuota baja: ${input.odds.toFixed(2)} < ${context.minOdds.toFixed(2)} mínimo`,
      blockedBy: 'ODDS_LOW',
    };
  }

  // Check combat score
  if (input.score < context.minScore) {
    return {
      passed: false,
      reason: `Score bajo: ${input.score} < ${context.minScore} mínimo`,
      blockedBy: 'SCORE_LOW',
    };
  }

  // Check volatility
  if (input.volatility === 'HIGH') {
    return {
      passed: false,
      reason: 'Alta volatilidad detectada — línea inestable',
      blockedBy: 'HIGH_VOLATILITY',
    };
  }

  // Check overexposure to same event
  if (input.sameEventCount > 1) {
    return {
      passed: false,
      reason: `Overexposure evento: ${input.sameEventCount} picks en mismo evento`,
      blockedBy: 'OVEREXPOSURE',
    };
  }

  // Check late steam
  if (input.isLateSteam) {
    return {
      passed: false,
      reason: 'Steam tardío detectado — movimiento sospechoso',
      blockedBy: 'LATE_STEAM',
    };
  }

  // Check Pinnacle inclusion
  if (!input.pinnacleIncluded) {
    return {
      passed: false,
      reason: 'Pinnacle no incluido — odds no validadas',
      blockedBy: 'NO_PINNACLE',
    };
  }

  // Check minimum bookmakers
  if (input.bookmakerCount < 3) {
    return {
      passed: false,
      reason: `Solo ${input.bookmakerCount} casas — necesita 3+`,
      blockedBy: 'FEW_BOOKMAKERS',
    };
  }

  // All checks passed
  return {
    passed: true,
    reason: 'Todos los criterios cumplidos',
  };
}

/**
 * Get quality gate context for a risk mode
 */
export function getQualityGateContext(mode: 'CONSERVADOR' | 'NORMAL' | 'AGRESIVO'): QualityGateContext {
  const configs: Record<string, QualityGateContext> = {
    CONSERVADOR: { minEV: 0.08, minOdds: 1.8, minScore: 78 },
    NORMAL: { minEV: 0.06, minOdds: 1.6, minScore: 72 },
    AGRESIVO: { minEV: 0.05, minOdds: 1.5, minScore: 68 },
  };
  return configs[mode] || configs.NORMAL;
}

/**
 * UFC-specific quality adjustments
 */
export function applyUFCPenalties(input: QualityCheckInput): QualityCheckInput {
  // UFC requires higher EV due to lower liquidity
  return {
    ...input,
    // Apply liquidity penalty (reduce effective EV by 10%)
    ev: input.ev * 0.9,
    // UFC is inherently more volatile
    volatility: input.volatility === 'MEDIUM' ? 'HIGH' : input.volatility,
  };
}
