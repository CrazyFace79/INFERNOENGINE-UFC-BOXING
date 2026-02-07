/**
 * INFERNO DECISION ENGINE v4.0 — PADRE RULES
 * 
 * Three states: APOSTAR, OBSERVAR, NO_TOCAR
 * No ambiguous states. No fake confidence.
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
  bookmakerCount: number;
  pinnacleIncluded: boolean;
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

// LAUNCH MODE thresholds — adapted for real data availability
const THRESHOLDS = {
  CIE_MIN_APOSTAR: 65,        // was 72
  CIE_MIN_OBSERVAR: 55,
  EDGE_MIN_APOSTAR: 3.0,      // was 5.0
  EV_MIN_APOSTAR: 3.0,        // was 6.0
  MIN_BOOKMAKERS_APOSTAR: 2,   // was 3
  MIN_COMBAT_SCORE: 1,
};

/**
 * Main decision calculation — APOSTAR / OBSERVAR / NO_TOCAR
 */
export function calculateDecision(input: DecisionInput): DecisionOutput {
  const reasons: string[] = [];

  // Insufficient data → NO_TOCAR only if score is truly zero
  if (input.cieScore < THRESHOLDS.MIN_COMBAT_SCORE) {
    return noTocar('Datos insuficientes para análisis fiable', ['Datos insuficientes para ambos peleadores']);
  }

  // LOW data confidence → OBSERVAR (not blocked), allow user to see the analysis
  if (input.dataConfidence === 'LOW') {
    if (input.edge !== null && input.edge >= THRESHOLDS.EDGE_MIN_APOSTAR && input.cieScore >= THRESHOLDS.CIE_MIN_OBSERVAR) {
      return observar(
        `Datos limitados — análisis basado en odds de mercado`,
        ['⚠️ Datos estimados desde odds (no verificados)', `Edge detectado: ${input.edge.toFixed(1)}%`]
      );
    }
    return observar('Datos limitados — esperando confirmación de mercado', ['Confianza de datos baja — análisis basado en estimaciones']);
  }

  // No market → NO_TOCAR
  if (input.edge === null) {
    return noTocar('Sin cuotas disponibles', ['Sin mercado disponible']);
  }

  // Edge insufficient but CIE decent → OBSERVAR
  if (input.edge < THRESHOLDS.EDGE_MIN_APOSTAR) {
    if (input.cieScore >= THRESHOLDS.CIE_MIN_OBSERVAR) {
      return observar(`Edge insuficiente (${input.edge.toFixed(1)}%) — CIE aceptable`, [
        `Edge bajo (${input.edge.toFixed(1)}%)`,
        `CIE score: ${input.cieScore}/120`,
      ]);
    }
    return noTocar(`Edge insuficiente (${input.edge.toFixed(1)}%)`, [`Edge insuficiente (${input.edge.toFixed(1)}%)`]);
  }

  // EV too low → OBSERVAR
  if (input.ev === null || input.ev < THRESHOLDS.EV_MIN_APOSTAR) {
    return observar(`EV insuficiente (${input.ev?.toFixed(1) ?? 'N/D'}%)`, [`EV bajo (${input.ev?.toFixed(1) ?? 'N/D'}%)`]);
  }

  // Not enough bookmakers → OBSERVAR
  if (input.bookmakerCount < THRESHOLDS.MIN_BOOKMAKERS_APOSTAR) {
    return observar(`Pocas casas de apuestas (${input.bookmakerCount})`, [`Pocas casas (${input.bookmakerCount})`]);
  }

  // CIE too low → NO_TOCAR
  if (input.cieScore < THRESHOLDS.CIE_MIN_APOSTAR) {
    if (input.cieScore >= THRESHOLDS.CIE_MIN_OBSERVAR) {
      return observar(`Combat Score moderado (${input.cieScore}/120)`, [`CIE score moderado (${input.cieScore}/120)`]);
    }
    return noTocar(`Combat Score insuficiente (${input.cieScore}/120)`, [`CIE score bajo (${input.cieScore}/120)`]);
  }

  // ALL criteria met → APOSTAR
  reasons.push(`CIE score sólido (${input.cieScore}/120)`);
  reasons.push(`Edge favorable (${input.edge.toFixed(1)}%)`);
  reasons.push(`EV atractivo (${input.ev.toFixed(1)}%)`);
  if (input.pinnacleIncluded) reasons.push('Pinnacle incluido');

  return {
    decision: 'APOSTAR',
    reason: `Edge confirmado (${input.edge.toFixed(1)}%) con fundamentos sólidos`,
    reasons,
    discardedReasons: [],
    marketTrap: null,
    edgePostMarket: input.edge,
    oddsVolatility: null,
    canExport: true,
    showBetCTA: true,
  };
}

function noTocar(reason: string, discarded: string[]): DecisionOutput {
  return {
    decision: 'NO_TOCAR',
    reason,
    reasons: [],
    discardedReasons: discarded,
    marketTrap: null,
    edgePostMarket: null,
    oddsVolatility: null,
    canExport: false,
    showBetCTA: false,
  };
}

function observar(reason: string, discarded: string[]): DecisionOutput {
  return {
    decision: 'OBSERVAR',
    reason,
    reasons: [],
    discardedReasons: discarded,
    marketTrap: null,
    edgePostMarket: null,
    oddsVolatility: null,
    canExport: false,
    showBetCTA: false,
  };
}

export const AUTHORITY_PHRASES = {
  NO_EDGE: 'El mercado ya ha reaccionado',
  HIGH_PROB_LOW_VALUE: 'Alta probabilidad ≠ buena apuesta',
  NO_STATISTICAL_EDGE: 'Este evento no ofrece ventaja estadística',
  DATA_INSUFFICIENT: 'Datos insuficientes para decisión',
  DEFENSIVE_DAY: 'Hoy el sistema NO recomienda apostar. No apostar también es una decisión.',
};

export function getDiscardedReasonText(reason: string): string {
  return reason;
}
