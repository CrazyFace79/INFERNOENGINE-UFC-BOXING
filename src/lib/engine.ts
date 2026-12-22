// ============================================
// INFERNO ENGINE PRO - Core Analysis Engine
// ============================================
// REGLAS FUNDAMENTALES:
// - EV ≤ 0 → NO PICK
// - modelProb null/0/inválida → NO PICK
// - confidence < 50 → NO PICK
// - AVOID nunca se renderiza
// - Máximo 1 pick por evento
// ============================================

import { RawFight, ProcessedPick, PickType } from '@/types'

// ============================================
// EV ENGINE
// EV = (odds * modelProb) - 1
// ============================================
export function calculateEV(odds: number, modelProb: number): number {
  if (!isValidModelProb(modelProb)) return -1
  if (odds <= 1) return -1
  return (odds * modelProb) - 1
}

// ============================================
// CONFIDENCE ENGINE
// confidence = modelProb * 100
// +10 si EV > 5%
// +20 si EV > 10%
// capado a 100
// ============================================
export function calculateConfidence(modelProb: number, ev: number): number {
  if (!isValidModelProb(modelProb)) return 0

  let confidence = modelProb * 100

  if (ev > 0.10) {
    confidence += 20
  } else if (ev > 0.05) {
    confidence += 10
  }

  return Math.min(confidence, 100)
}

// ============================================
// CLASSIFIER
// GODMODE: EV ≥ 6% AND confidence ≥ 70
// VALUE: EV ≥ 3%
// else: DESCARTAR (return null)
// ============================================
export function classifyPick(ev: number, confidence: number): PickType | null {
  if (ev >= 0.06 && confidence >= 70) {
    return 'GODMODE'
  }
  if (ev >= 0.03) {
    return 'VALUE'
  }
  return null
}

// ============================================
// STAKE ENGINE
// GODMODE → 1.0%
// VALUE → 0.5%
// No EV → null
// ============================================
export function calculateStake(pickType: PickType | null): number | null {
  if (!pickType) return null

  switch (pickType) {
    case 'GODMODE':
      return 1.0
    case 'VALUE':
      return 0.5
    default:
      return null
  }
}

// ============================================
// VALIDATION HELPERS
// ============================================
function isValidModelProb(modelProb: number | null | undefined): modelProb is number {
  if (modelProb === null || modelProb === undefined) return false
  if (typeof modelProb !== 'number') return false
  if (isNaN(modelProb)) return false
  if (modelProb <= 0 || modelProb > 1) return false
  return true
}

function isValidOdds(odds: number | null | undefined): odds is number {
  if (odds === null || odds === undefined) return false
  if (typeof odds !== 'number') return false
  if (isNaN(odds)) return false
  if (odds <= 1) return false
  return true
}

// ============================================
// PROCESS SINGLE FIGHT
// Returns ProcessedPick or null if should be discarded
// ============================================
export function processFight(fight: RawFight): ProcessedPick | null {
  // BLOCK: Invalid modelProb
  if (!isValidModelProb(fight.modelProb)) {
    return null
  }

  // BLOCK: Invalid odds
  if (!isValidOdds(fight.odds)) {
    return null
  }

  const impliedProb = 1 / fight.odds
  const ev = calculateEV(fight.odds, fight.modelProb)

  // BLOCK: EV ≤ 0
  if (ev <= 0) {
    return null
  }

  const confidence = calculateConfidence(fight.modelProb, ev)

  // BLOCK: confidence < 50
  if (confidence < 50) {
    return null
  }

  const pickType = classifyPick(ev, confidence)

  // BLOCK: Does not meet VALUE threshold
  if (!pickType) {
    return null
  }

  const stake = calculateStake(pickType)

  return {
    fightId: fight.id,
    eventId: fight.eventId,
    eventName: fight.eventName,
    eventDate: fight.eventDate,
    sport: fight.sport,
    fighter: fight.fighterA,
    opponent: fight.fighterB,
    odds: fight.odds,
    impliedProb,
    modelProb: fight.modelProb,
    ev,
    confidence,
    pickType,
    stake: stake ?? 0,
  }
}

// ============================================
// CONFLICT RESOLVER
// Agrupar por eventId
// Mantener solo el pick con mayor EV
// Eliminar el resto
// ============================================
export function resolveConflicts(picks: ProcessedPick[]): ProcessedPick[] {
  const eventMap = new Map<string, ProcessedPick>()

  for (const pick of picks) {
    const existing = eventMap.get(pick.eventId)

    if (!existing || pick.ev > existing.ev) {
      eventMap.set(pick.eventId, pick)
    }
  }

  return Array.from(eventMap.values())
}

// ============================================
// MAIN PROCESSING PIPELINE
// ============================================
export function processAllFights(fights: RawFight[]): ProcessedPick[] {
  // 1. Process each fight
  const processed: ProcessedPick[] = []

  for (const fight of fights) {
    const pick = processFight(fight)
    if (pick) {
      processed.push(pick)
    }
  }

  // 2. Resolve conflicts (max 1 per event)
  const resolved = resolveConflicts(processed)

  // 3. Sort by EV descending
  resolved.sort((a, b) => b.ev - a.ev)

  return resolved
}

// ============================================
// ENGINE STATUS
// ============================================
export function getEngineStatus(picks: ProcessedPick[]): 'ACTIVE' | 'PARTIAL' | 'DOWN' {
  if (picks.length === 0) {
    return 'DOWN'
  }

  const hasGodmode = picks.some(p => p.pickType === 'GODMODE')

  if (hasGodmode) {
    return 'ACTIVE'
  }

  return 'PARTIAL'
}
