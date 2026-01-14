// MARKET / VALUE ENGINE
// Decides IF it's worth betting - Uses odds, EV, Kelly
// ONLY runs AFTER CIE - NEVER changes the CIE winner

import type { CombatRead, ValuePlay, MarketData, PickType } from '@/types/combat';
import { MARKET_THRESHOLDS } from '@/types/combat';

interface MarketInput {
  fighter1Odds: number; // American odds
  fighter2Odds: number;
  bookmakers: string[];
}

/**
 * Convert American odds to decimal
 */
function americanToDecimal(odds: number): number {
  if (odds > 0) {
    return (odds / 100) + 1;
  }
  return (100 / Math.abs(odds)) + 1;
}

/**
 * Calculate implied probability from decimal odds
 */
function calculateImpliedProbability(decimalOdds: number): number {
  return (1 / decimalOdds) * 100;
}

/**
 * Calculate Expected Value
 * EV = (Probability of Win × Potential Profit) - (Probability of Loss × Stake)
 */
function calculateEV(
  ourProbability: number, // Our estimated win probability
  decimalOdds: number
): number {
  const potentialProfit = decimalOdds - 1;
  const probWin = ourProbability / 100;
  const probLoss = 1 - probWin;

  const ev = (probWin * potentialProfit) - (probLoss * 1);
  return ev * 100; // Return as percentage
}

/**
 * Calculate Kelly Criterion
 * Kelly % = (bp - q) / b
 * b = decimal odds - 1
 * p = probability of winning
 * q = probability of losing
 */
function calculateKelly(
  probability: number,
  decimalOdds: number
): number {
  const b = decimalOdds - 1;
  const p = probability / 100;
  const q = 1 - p;

  const kelly = ((b * p) - q) / b;
  return Math.max(0, kelly * 100); // Return as percentage, min 0
}

/**
 * Calculate edge over the market
 */
function calculateEdge(
  ourProbability: number,
  impliedProbability: number
): number {
  return ourProbability - impliedProbability;
}

/**
 * Determine pick type based on combat score and EV
 */
function determinePickType(
  combatScore: number,
  ev: number,
  kelly: number,
  pinnacleIncluded: boolean,
  bookmakerCount: number
): { pickType: PickType; betAllowed: boolean; blockReason?: string } {
  // Block conditions
  if (combatScore < MARKET_THRESHOLDS.MIN_COMBAT_SCORE) {
    return {
      pickType: 'SKIP',
      betAllowed: false,
      blockReason: `Combat score ${combatScore} below minimum ${MARKET_THRESHOLDS.MIN_COMBAT_SCORE}`,
    };
  }

  if (ev < MARKET_THRESHOLDS.MIN_EV) {
    return {
      pickType: 'SKIP',
      betAllowed: false,
      blockReason: `EV ${ev.toFixed(1)}% below minimum ${MARKET_THRESHOLDS.MIN_EV}%`,
    };
  }

  if (kelly < MARKET_THRESHOLDS.MIN_KELLY) {
    return {
      pickType: 'SKIP',
      betAllowed: false,
      blockReason: `Kelly ${kelly.toFixed(2)}% below minimum ${MARKET_THRESHOLDS.MIN_KELLY}%`,
    };
  }

  if (bookmakerCount < MARKET_THRESHOLDS.MIN_BOOKMAKERS) {
    return {
      pickType: 'SKIP',
      betAllowed: false,
      blockReason: `Only ${bookmakerCount} bookmakers, need ${MARKET_THRESHOLDS.MIN_BOOKMAKERS}+`,
    };
  }

  if (!pinnacleIncluded) {
    return {
      pickType: 'SKIP',
      betAllowed: false,
      blockReason: 'Pinnacle odds required for validation',
    };
  }

  // KILL SHOT - High conviction play
  if (
    combatScore >= MARKET_THRESHOLDS.KILL_SHOT_COMBAT_SCORE &&
    ev >= MARKET_THRESHOLDS.KILL_SHOT_EV
  ) {
    return {
      pickType: 'KILL_SHOT',
      betAllowed: true,
    };
  }

  // VALUE PLAY - Standard value bet
  return {
    pickType: 'VALUE_PLAY',
    betAllowed: true,
  };
}

/**
 * MAIN MARKET ENGINE FUNCTION
 * Takes a CombatRead and market data, returns ValuePlay assessment
 * NEVER changes the CIE winner
 */
export function evaluateMarket(
  combatRead: CombatRead,
  marketInput: MarketInput
): ValuePlay {
  const { fighter1Odds, fighter2Odds, bookmakers } = marketInput;

  // Determine which fighter is our pick
  const isWinnerFighter1 = combatRead.winner === combatRead.fighter1.name;
  const pickedOdds = isWinnerFighter1 ? fighter1Odds : fighter2Odds;
  const opposingOdds = isWinnerFighter1 ? fighter2Odds : fighter1Odds;

  // Convert to decimal
  const pickedDecimal = americanToDecimal(pickedOdds);
  const opposingDecimal = americanToDecimal(opposingOdds);

  // Calculate implied probabilities
  const pickedImplied = calculateImpliedProbability(pickedDecimal);
  const opposingImplied = calculateImpliedProbability(opposingDecimal);

  // Our probability is based on combat score and confidence
  // Combat score 70 = ~70% win probability
  const ourProbability = Math.min(95, (combatRead.combatScore + combatRead.confidence) / 2);

  // Calculate value metrics
  const ev = calculateEV(ourProbability, pickedDecimal);
  const kelly = calculateKelly(ourProbability, pickedDecimal);
  const edge = calculateEdge(ourProbability, pickedImplied);

  const pinnacleIncluded = bookmakers.some(b => 
    b.toLowerCase().includes('pinnacle')
  );

  // Determine pick type and bet eligibility
  const { pickType, betAllowed, blockReason } = determinePickType(
    combatRead.combatScore,
    ev,
    kelly,
    pinnacleIncluded,
    bookmakers.length
  );

  const marketData: MarketData = {
    odds: {
      fighter1: fighter1Odds,
      fighter2: fighter2Odds,
    },
    impliedProbability: {
      fighter1: isWinnerFighter1 ? pickedImplied : opposingImplied,
      fighter2: isWinnerFighter1 ? opposingImplied : pickedImplied,
    },
    ev,
    kelly,
    edge,
    bookmakers,
    pinnacleIncluded,
  };

  return {
    ...combatRead,
    hasMarket: true,
    pickType,
    market: marketData,
    betAllowed,
    blockReason,
  };
}

/**
 * Check if a combat read qualifies for market evaluation
 */
export function qualifiesForMarket(combatRead: CombatRead): boolean {
  return combatRead.combatScore >= MARKET_THRESHOLDS.MIN_COMBAT_SCORE;
}
