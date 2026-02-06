/**
 * USER RISK ENGINE
 * 
 * Tracks and manages user risk exposure
 */

export interface UserRiskInput {
  sessionId: string;
  sport: string;
  stakeAmount: number;
  odds: number;
}

export interface UserRiskState {
  totalStake: number;
  exposureAmount: number;
  betsCount: number;
  riskScore: number;
  riskExceeded: boolean;
  sportExposure: Record<string, number>;
}

export interface RiskWarning {
  type: 'info' | 'warning' | 'critical';
  message: string;
  blockNewBets: boolean;
}

const THRESHOLDS = {
  MAX_DAILY_STAKE: 10, // units
  MAX_SINGLE_BET: 3,   // units
  MAX_SPORT_EXPOSURE: 6, // units per sport
  MAX_BETS_PER_DAY: 5,
  RISK_SCORE_WARNING: 60,
  RISK_SCORE_CRITICAL: 80,
};

export function calculateRiskScore(state: UserRiskState): number {
  let score = 0;
  
  // Stake utilization (40% weight)
  const stakeUtil = (state.totalStake / THRESHOLDS.MAX_DAILY_STAKE) * 40;
  score += Math.min(stakeUtil, 40);
  
  // Bet count (20% weight)
  const betCountUtil = (state.betsCount / THRESHOLDS.MAX_BETS_PER_DAY) * 20;
  score += Math.min(betCountUtil, 20);
  
  // Sport concentration (20% weight)
  const maxSportExposure = Math.max(...Object.values(state.sportExposure), 0);
  const sportConcentration = (maxSportExposure / THRESHOLDS.MAX_SPORT_EXPOSURE) * 20;
  score += Math.min(sportConcentration, 20);
  
  // Exposure ratio (20% weight)
  const exposureRatio = state.totalStake > 0 
    ? (state.exposureAmount / state.totalStake) * 20 
    : 0;
  score += Math.min(exposureRatio, 20);
  
  return Math.min(Math.round(score), 100);
}

export function evaluateRisk(state: UserRiskState): RiskWarning | null {
  const riskScore = calculateRiskScore(state);
  
  if (riskScore >= THRESHOLDS.RISK_SCORE_CRITICAL) {
    return {
      type: 'critical',
      message: 'Riesgo diario excedido. Nuevas apuestas bloqueadas.',
      blockNewBets: true,
    };
  }
  
  if (riskScore >= THRESHOLDS.RISK_SCORE_WARNING) {
    return {
      type: 'warning',
      message: `Riesgo elevado (${riskScore}%). Considera reducir exposición.`,
      blockNewBets: false,
    };
  }
  
  if (state.totalStake >= THRESHOLDS.MAX_DAILY_STAKE * 0.8) {
    return {
      type: 'info',
      message: 'Cerca del límite diario de stake.',
      blockNewBets: false,
    };
  }
  
  return null;
}

export function canPlaceBet(
  state: UserRiskState,
  proposedStake: number,
  sport: string
): { allowed: boolean; reason?: string } {
  // Check single bet limit
  if (proposedStake > THRESHOLDS.MAX_SINGLE_BET) {
    return {
      allowed: false,
      reason: `Stake máximo por apuesta: ${THRESHOLDS.MAX_SINGLE_BET} unidades`,
    };
  }
  
  // Check daily stake limit
  if (state.totalStake + proposedStake > THRESHOLDS.MAX_DAILY_STAKE) {
    return {
      allowed: false,
      reason: 'Límite diario de stake alcanzado',
    };
  }
  
  // Check sport exposure
  const currentSportExposure = state.sportExposure[sport] || 0;
  if (currentSportExposure + proposedStake > THRESHOLDS.MAX_SPORT_EXPOSURE) {
    return {
      allowed: false,
      reason: `Exposición máxima en ${sport} alcanzada`,
    };
  }
  
  // Check bet count
  if (state.betsCount >= THRESHOLDS.MAX_BETS_PER_DAY) {
    return {
      allowed: false,
      reason: 'Número máximo de apuestas diarias alcanzado',
    };
  }
  
  // Check risk score
  if (state.riskScore >= THRESHOLDS.RISK_SCORE_CRITICAL) {
    return {
      allowed: false,
      reason: 'Puntuación de riesgo crítica',
    };
  }
  
  return { allowed: true };
}

export function createInitialRiskState(): UserRiskState {
  return {
    totalStake: 0,
    exposureAmount: 0,
    betsCount: 0,
    riskScore: 0,
    riskExceeded: false,
    sportExposure: {},
  };
}

export function updateRiskState(
  state: UserRiskState,
  input: UserRiskInput
): UserRiskState {
  const newState = { ...state };
  
  newState.totalStake += input.stakeAmount;
  newState.exposureAmount += input.stakeAmount * (input.odds - 1);
  newState.betsCount += 1;
  
  if (!newState.sportExposure[input.sport]) {
    newState.sportExposure[input.sport] = 0;
  }
  newState.sportExposure[input.sport] += input.stakeAmount;
  
  newState.riskScore = calculateRiskScore(newState);
  newState.riskExceeded = newState.riskScore >= THRESHOLDS.RISK_SCORE_CRITICAL;
  
  return newState;
}
