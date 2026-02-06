/**
 * INFERNO DECISION ENGINE v3.0 — STABILIZED
 * 
 * Only two states: APOSTAR or NO_APOSTAR
 * NO ambiguous states. NO fake confidence.
 */

export type DecisionState = 'APOSTAR' | 'NO_APOSTAR';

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

const THRESHOLDS = {
  CIE_MIN_APOSTAR: 72,
  EDGE_MIN_APOSTAR: 5.0,
  EV_MIN_APOSTAR: 6.0,
  MIN_BOOKMAKERS_APOSTAR: 3,
  MIN_COMBAT_SCORE: 1,
};

/**
 * Main decision calculation — binary: APOSTAR or NO_APOSTAR
 */
export function calculateDecision(input: DecisionInput): DecisionOutput {
  const reasons: string[] = [];
  const discardedReasons: string[] = [];

  // Insufficient data → NO_APOSTAR
  if (input.cieScore < THRESHOLDS.MIN_COMBAT_SCORE) {
    return noApostar('Datos insuficientes para análisis fiable', ['Datos insuficientes para ambos peleadores']);
  }

  if (input.dataConfidence === 'LOW') {
    return noApostar('Datos insuficientes para análisis fiable', ['Confianza de datos baja']);
  }

  // No market → NO_APOSTAR
  if (input.edge === null) {
    return noApostar('Sin cuotas disponibles', ['Sin mercado disponible']);
  }

  // Edge insufficient → NO_APOSTAR
  if (input.edge < THRESHOLDS.EDGE_MIN_APOSTAR) {
    return noApostar(`Edge insuficiente (${input.edge.toFixed(1)}%)`, [`Edge insuficiente (${input.edge.toFixed(1)}%)`]);
  }

  // EV too low → NO_APOSTAR
  if (input.ev === null || input.ev < THRESHOLDS.EV_MIN_APOSTAR) {
    return noApostar(`EV insuficiente (${input.ev?.toFixed(1) ?? 'N/D'}%)`, [`EV bajo (${input.ev?.toFixed(1) ?? 'N/D'}%)`]);
  }

  // Not enough bookmakers → NO_APOSTAR
  if (input.bookmakerCount < THRESHOLDS.MIN_BOOKMAKERS_APOSTAR) {
    return noApostar(`Pocas casas de apuestas (${input.bookmakerCount})`, [`Pocas casas (${input.bookmakerCount})`]);
  }

  // CIE too low → NO_APOSTAR
  if (input.cieScore < THRESHOLDS.CIE_MIN_APOSTAR) {
    return noApostar(`Combat Score insuficiente (${input.cieScore}/120)`, [`CIE score bajo (${input.cieScore}/120)`]);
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

function noApostar(reason: string, discarded: string[]): DecisionOutput {
  return {
    decision: 'NO_APOSTAR',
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
