// ============================================
// INFERNO ENGINE PRO - Core Types
// ============================================

export type Sport = 'ufc' | 'boxing'

export type PickType = 'GODMODE' | 'VALUE'

export type EngineStatus = 'ACTIVE' | 'PARTIAL' | 'DOWN'

export type SubscriptionPlan = 'FREE' | 'PRO' | 'ELITE'

// Raw fight data from external source / database
export interface RawFight {
  id: string
  eventId: string
  eventName: string
  eventDate: string
  sport: Sport
  fighterA: string
  fighterB: string
  odds: number // Decimal odds for fighterA
  modelProb: number | null // Model probability for fighterA (0-1)
  bookmaker: string
  updatedAt: string
}

// Processed pick after engine analysis
export interface ProcessedPick {
  fightId: string
  eventId: string
  eventName: string
  eventDate: string
  sport: Sport
  fighter: string
  opponent: string
  odds: number
  impliedProb: number
  modelProb: number
  ev: number
  confidence: number
  pickType: PickType
  stake: number
}

// User subscription data
export interface UserSubscription {
  id: string
  userId: string
  plan: SubscriptionPlan
  stripeCustomerId: string | null
  stripeSubscriptionId: string | null
  status: 'active' | 'canceled' | 'past_due' | 'trialing'
  currentPeriodEnd: string | null
  createdAt: string
  updatedAt: string
}

// Pick limits per plan
export interface PlanLimits {
  maxPicksPerDay: number
  showStake: boolean
  showGodmode: boolean
  fullHistory: boolean
  alerts: boolean
  earlyAccess: boolean
  exports: boolean
}

export const PLAN_LIMITS: Record<SubscriptionPlan, PlanLimits> = {
  FREE: {
    maxPicksPerDay: 1,
    showStake: false,
    showGodmode: false,
    fullHistory: false,
    alerts: false,
    earlyAccess: false,
    exports: false,
  },
  PRO: {
    maxPicksPerDay: 3,
    showStake: true,
    showGodmode: true,
    fullHistory: true,
    alerts: true,
    earlyAccess: false,
    exports: false,
  },
  ELITE: {
    maxPicksPerDay: 3,
    showStake: true,
    showGodmode: true,
    fullHistory: true,
    alerts: true,
    earlyAccess: true,
    exports: true,
  },
}
