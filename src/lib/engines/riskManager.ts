// RISK MANAGER — Dynamic stake calculation without fixed Kelly
// stake = bankroll.total * base * drawdownPenalty

export type RiskMode = 'CONSERVADOR' | 'NORMAL' | 'AGRESIVO';

export interface BankrollState {
  total: number;
  initialCapital: number;
  currentDrawdown: number; // Percentage from peak (0-1)
  maxDrawdown: number;     // Maximum acceptable drawdown
}

export interface StakeCalculation {
  stake: number;
  stakePercent: number;
  reasoning: string;
  drawdownPenalty: number;
  basePercent: number;
}

// Base stake percentages per mode
const BASE_STAKES: Record<RiskMode, number> = {
  CONSERVADOR: 0.01,  // 1% base
  NORMAL: 0.02,       // 2% base
  AGRESIVO: 0.03,     // 3% base
};

// Maximum stake caps per mode
const MAX_STAKES: Record<RiskMode, number> = {
  CONSERVADOR: 0.02,  // 2% max
  NORMAL: 0.04,       // 4% max
  AGRESIVO: 0.06,     // 6% max
};

// Drawdown thresholds that trigger penalties
const DRAWDOWN_THRESHOLDS = {
  WARNING: 0.10,    // 10% drawdown
  DANGER: 0.20,     // 20% drawdown
  CRITICAL: 0.30,   // 30% drawdown
  STOP: 0.40,       // 40% drawdown — STOP betting
};

/**
 * Calculate drawdown penalty multiplier
 * Reduces stake as drawdown increases
 */
function calculateDrawdownPenalty(drawdown: number): number {
  if (drawdown >= DRAWDOWN_THRESHOLDS.STOP) {
    return 0; // Stop betting
  }
  if (drawdown >= DRAWDOWN_THRESHOLDS.CRITICAL) {
    return 0.25; // 75% reduction
  }
  if (drawdown >= DRAWDOWN_THRESHOLDS.DANGER) {
    return 0.5; // 50% reduction
  }
  if (drawdown >= DRAWDOWN_THRESHOLDS.WARNING) {
    return 0.75; // 25% reduction
  }
  return 1; // No penalty
}

/**
 * Calculate stake for a given pick
 */
export function calculateStake(
  bankroll: BankrollState,
  mode: RiskMode,
  ev?: number,
  confidence?: number
): StakeCalculation {
  const basePercent = BASE_STAKES[mode];
  const maxPercent = MAX_STAKES[mode];
  const drawdownPenalty = calculateDrawdownPenalty(bankroll.currentDrawdown);

  // Stop betting if drawdown is too high
  if (drawdownPenalty === 0) {
    return {
      stake: 0,
      stakePercent: 0,
      reasoning: `STOP — Drawdown ${(bankroll.currentDrawdown * 100).toFixed(1)}% supera límite`,
      drawdownPenalty: 0,
      basePercent,
    };
  }

  // Adjust stake based on EV and confidence
  let adjustedPercent = basePercent;
  
  // Boost for high EV (>10%)
  if (ev && ev > 0.10) {
    adjustedPercent *= 1.25;
  }
  
  // Boost for high confidence (>80)
  if (confidence && confidence > 80) {
    adjustedPercent *= 1.2;
  }

  // Apply drawdown penalty
  adjustedPercent *= drawdownPenalty;

  // Cap at maximum
  adjustedPercent = Math.min(adjustedPercent, maxPercent);

  const stake = bankroll.total * adjustedPercent;

  let reasoning = `Base ${(basePercent * 100).toFixed(1)}%`;
  if (drawdownPenalty < 1) {
    reasoning += ` × ${drawdownPenalty} (drawdown penalty)`;
  }
  if (ev && ev > 0.10) {
    reasoning += ` + boost EV`;
  }
  if (confidence && confidence > 80) {
    reasoning += ` + boost confianza`;
  }

  return {
    stake: Math.round(stake * 100) / 100, // Round to 2 decimals
    stakePercent: adjustedPercent,
    reasoning,
    drawdownPenalty,
    basePercent,
  };
}

/**
 * Get risk mode configuration
 */
export function getRiskModeConfig(mode: RiskMode) {
  return {
    mode,
    baseStake: BASE_STAKES[mode],
    maxStake: MAX_STAKES[mode],
    description: {
      CONSERVADOR: 'Riesgo mínimo. Preservación de capital.',
      NORMAL: 'Balance entre crecimiento y protección.',
      AGRESIVO: 'Máximo crecimiento. Mayor volatilidad.',
    }[mode],
  };
}

/**
 * Calculate current drawdown
 */
export function calculateDrawdown(current: number, peak: number): number {
  if (peak <= 0) return 0;
  return Math.max(0, (peak - current) / peak);
}

/**
 * Check if betting should be stopped
 */
export function shouldStopBetting(bankroll: BankrollState): boolean {
  return bankroll.currentDrawdown >= DRAWDOWN_THRESHOLDS.STOP;
}
