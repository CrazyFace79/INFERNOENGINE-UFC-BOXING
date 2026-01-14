// DECISION ADVISOR — Returns ONLY BET or NO_BET
// No suggestions, no "you decide" — DECIDES

import { qualityGate, getQualityGateContext, applyUFCPenalties, type QualityCheckInput, type QualityGateContext } from './qualityGate';
import { calculateStake, shouldStopBetting, type RiskMode, type BankrollState, type StakeCalculation } from './riskManager';

export interface PickData {
  id: string;
  fightId: string;
  fighter: string;
  opponent: string;
  eventName: string;
  eventDate: string;
  sport: 'ufc' | 'boxing';
  combatScore: number;
  confidence: number;
  ev: number;
  odds: number;        // Decimal odds
  edge: number;
  pickType: 'VALUE_PLAY' | 'KILL_SHOT' | 'COMBAT_READ' | 'SKIP';
  pinnacleIncluded: boolean;
  bookmakerCount: number;
  volatility: 'LOW' | 'MEDIUM' | 'HIGH';
  isLateSteam: boolean;
}

export interface BetDecision {
  decision: 'BET' | 'NO_BET';
  reason: string;
  picks: ExecutablePick[];
  totalStake: number;
  summary: string;
}

export interface ExecutablePick extends PickData {
  stake: StakeCalculation;
  qualityPassed: boolean;
}

/**
 * DECISION ADVISOR
 * Returns ONLY BET or NO_BET with executable picks
 */
export function makeDecision(
  picks: PickData[],
  bankroll: BankrollState,
  mode: RiskMode
): BetDecision {
  // Check if betting should be stopped
  if (shouldStopBetting(bankroll)) {
    return {
      decision: 'NO_BET',
      reason: `STOP — Drawdown ${(bankroll.currentDrawdown * 100).toFixed(1)}% supera límite seguro`,
      picks: [],
      totalStake: 0,
      summary: 'Drawdown crítico. No apostar.',
    };
  }

  // No picks available
  if (!picks || picks.length === 0) {
    return {
      decision: 'NO_BET',
      reason: 'No hay picks disponibles',
      picks: [],
      totalStake: 0,
      summary: 'Sin oportunidades de valor.',
    };
  }

  const context = getQualityGateContext(mode);
  const executablePicks: ExecutablePick[] = [];

  // Group picks by event to check overexposure
  const eventCounts: Record<string, number> = {};
  picks.forEach(p => {
    eventCounts[p.eventName] = (eventCounts[p.eventName] || 0) + 1;
  });

  // Process each pick through quality gate
  for (const pick of picks) {
    // Skip non-bettable picks
    if (pick.pickType === 'COMBAT_READ' || pick.pickType === 'SKIP') {
      continue;
    }

    let input: QualityCheckInput = {
      ev: pick.ev,
      odds: pick.odds,
      score: pick.combatScore,
      volatility: pick.volatility,
      sameEventCount: eventCounts[pick.eventName] || 1,
      isLateSteam: pick.isLateSteam,
      pinnacleIncluded: pick.pinnacleIncluded,
      bookmakerCount: pick.bookmakerCount,
    };

    // Apply UFC-specific penalties
    if (pick.sport === 'ufc') {
      input = applyUFCPenalties(input);
    }

    const gateResult = qualityGate(input, context);

    if (gateResult.passed) {
      const stake = calculateStake(bankroll, mode, pick.ev, pick.confidence);
      
      if (stake.stake > 0) {
        executablePicks.push({
          ...pick,
          stake,
          qualityPassed: true,
        });
      }
    }
  }

  // No picks passed quality gate
  if (executablePicks.length === 0) {
    return {
      decision: 'NO_BET',
      reason: 'Ningún pick pasó el Quality Gate',
      picks: [],
      totalStake: 0,
      summary: 'Picks disponibles pero sin valor ejecutable.',
    };
  }

  // Sort by EV descending and limit by mode
  const maxPicks = mode === 'CONSERVADOR' ? 2 : mode === 'NORMAL' ? 3 : 5;
  const sortedPicks = executablePicks
    .sort((a, b) => b.ev - a.ev)
    .slice(0, maxPicks);

  const totalStake = sortedPicks.reduce((sum, p) => sum + p.stake.stake, 0);

  // Check if total stake is reasonable (max 15% of bankroll per day)
  if (totalStake > bankroll.total * 0.15) {
    // Reduce stakes proportionally
    const reduction = (bankroll.total * 0.15) / totalStake;
    sortedPicks.forEach(p => {
      p.stake.stake *= reduction;
      p.stake.stakePercent *= reduction;
      p.stake.reasoning += ' (reducido por límite diario)';
    });
  }

  const finalTotalStake = sortedPicks.reduce((sum, p) => sum + p.stake.stake, 0);

  // Determine best pick for summary
  const bestPick = sortedPicks[0];
  const killShots = sortedPicks.filter(p => p.pickType === 'KILL_SHOT');

  let summary = '';
  if (killShots.length > 0) {
    summary = `🔥 ${killShots.length} KILL SHOT${killShots.length > 1 ? 'S' : ''} disponible${killShots.length > 1 ? 's' : ''}`;
  } else {
    summary = `💰 ${sortedPicks.length} VALUE PLAY${sortedPicks.length > 1 ? 'S' : ''} ejecutable${sortedPicks.length > 1 ? 's' : ''}`;
  }

  return {
    decision: 'BET',
    reason: `${sortedPicks.length} pick${sortedPicks.length > 1 ? 's' : ''} pasó Quality Gate (${mode})`,
    picks: sortedPicks,
    totalStake: Math.round(finalTotalStake * 100) / 100,
    summary,
  };
}

/**
 * Quick check if there's any value today
 */
export function hasValueToday(picks: PickData[], mode: RiskMode): boolean {
  const context = getQualityGateContext(mode);
  
  return picks.some(pick => {
    if (pick.pickType === 'COMBAT_READ' || pick.pickType === 'SKIP') {
      return false;
    }
    
    const input: QualityCheckInput = {
      ev: pick.ev,
      odds: pick.odds,
      score: pick.combatScore,
      volatility: pick.volatility,
      sameEventCount: 1,
      isLateSteam: pick.isLateSteam,
      pinnacleIncluded: pick.pinnacleIncluded,
      bookmakerCount: pick.bookmakerCount,
    };
    
    return qualityGate(input, context).passed;
  });
}
