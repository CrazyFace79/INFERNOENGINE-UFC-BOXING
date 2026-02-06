/**
 * DEFENSIVE DAY ENGINE
 * 
 * Determines if the current day should be marked as defensive
 * (no betting recommendations)
 */

export interface DefensiveDayInput {
  totalEvents: number;
  validPicksCount: number;
  averageEdge: number | null;
  globalRiskScore: number;
  marketTrapsDetected: number;
}

export interface DefensiveDayOutput {
  isDefensive: boolean;
  reason: string;
  severity: 'normal' | 'elevated' | 'critical';
}

const THRESHOLDS = {
  MIN_VALID_PICKS: 1,
  MIN_AVERAGE_EDGE: 3.0,
  MAX_GLOBAL_RISK: 75,
  MAX_MARKET_TRAPS_RATIO: 0.5, // 50% of events have traps
};

export function evaluateDefensiveDay(input: DefensiveDayInput): DefensiveDayOutput {
  // No valid picks available
  if (input.validPicksCount === 0) {
    return {
      isDefensive: true,
      reason: 'No hay picks con edge válido para hoy',
      severity: 'normal',
    };
  }
  
  // Global risk too high
  if (input.globalRiskScore > THRESHOLDS.MAX_GLOBAL_RISK) {
    return {
      isDefensive: true,
      reason: 'Riesgo global elevado - protección de bankroll activada',
      severity: 'critical',
    };
  }
  
  // Too many market traps
  const trapRatio = input.totalEvents > 0 
    ? input.marketTrapsDetected / input.totalEvents 
    : 0;
  
  if (trapRatio > THRESHOLDS.MAX_MARKET_TRAPS_RATIO) {
    return {
      isDefensive: true,
      reason: 'Múltiples trampas de mercado detectadas',
      severity: 'elevated',
    };
  }
  
  // Average edge too low across all events
  if (input.averageEdge !== null && input.averageEdge < THRESHOLDS.MIN_AVERAGE_EDGE) {
    return {
      isDefensive: true,
      reason: 'Edge promedio insuficiente en el mercado actual',
      severity: 'normal',
    };
  }
  
  return {
    isDefensive: false,
    reason: '',
    severity: 'normal',
  };
}

export const DEFENSIVE_DAY_MESSAGES = {
  banner: '🛡️ DÍA DEFENSIVO',
  subtitle: 'Hoy el sistema NO recomienda apostar. No apostar también es una decisión.',
  details: [
    'Los picks mostrados están en modo OBSERVAR',
    'Las exportaciones están bloqueadas',
    'El mercado no ofrece ventaja estadística hoy',
  ],
};
