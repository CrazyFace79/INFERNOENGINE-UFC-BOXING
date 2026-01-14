// INFERNO ENGINE — Type Definitions

export type Sport = 'ufc' | 'boxing';

export type PickType = 'COMBAT_READ' | 'VALUE_PLAY' | 'KILL_SHOT' | 'SKIP';

export type FinishMethod = 'KO/TKO' | 'SUB' | 'DEC' | 'UD' | 'SD' | 'MD' | 'TKO';

export interface Fighter {
  id: string;
  name: string;
  nickname?: string;
  record: string;
  age: number;
  height?: string;
  reach?: string;
  stance?: string;
  wins: {
    total: number;
    ko: number;
    sub: number;
    dec: number;
  };
  losses: {
    total: number;
    ko: number;
    sub: number;
    dec: number;
  };
  streak: number; // positive = win streak, negative = loss streak
  lastFights: FightResult[];
}

export interface FightResult {
  opponent: string;
  result: 'W' | 'L' | 'NC' | 'D';
  method: FinishMethod;
  round: number;
  date: string;
}

export interface CombatScoreFactors {
  momentum: number;
  victoryMethod: number;
  lossMethod: number;
  durability: number;
  styleMatchup: number;
  ageWear: number;
}

export interface CombatRead {
  id: string;
  type: 'COMBAT_READ';
  sport: Sport;
  eventName: string;
  eventDate: string;
  fighter1: Fighter;
  fighter2: Fighter;
  winner: string;
  combatScore: number;
  confidence: number;
  factors: CombatScoreFactors;
  likelyFinish: string;
  reasoning: string[];
  createdAt: string;
  hasMarket: boolean;
}

export interface MarketData {
  odds: {
    fighter1: number;
    fighter2: number;
  };
  impliedProbability: {
    fighter1: number;
    fighter2: number;
  };
  ev: number;
  kelly: number;
  edge: number;
  bookmakers: string[];
  pinnacleIncluded: boolean;
}

export interface ValuePlay extends CombatRead {
  pickType: PickType;
  market: MarketData;
  betAllowed: boolean;
  blockReason?: string;
}

export interface PickCard {
  id: string;
  sport: Sport;
  eventName: string;
  eventDate: string;
  fighter1: Fighter;
  fighter2: Fighter;
  combatRead: CombatRead;
  valuePlay?: ValuePlay;
  pickType: PickType;
  marketStatus: 'NO_MARKET' | 'NOT_BETTABLE' | 'BET_ALLOWED';
}

// CIE Calculation thresholds
export const CIE_THRESHOLDS = {
  DOMINANT: 70,
  SOLID_FAVORITE: 60,
  CLOSE_FIGHT: 50,
  INFERIOR: 0,
} as const;

// Market Engine thresholds
export const MARKET_THRESHOLDS = {
  MIN_COMBAT_SCORE: 60,
  MIN_EV: 6,
  MIN_KELLY: 1.25,
  MIN_BOOKMAKERS: 3,
  KILL_SHOT_COMBAT_SCORE: 75,
  KILL_SHOT_EV: 8,
} as const;
