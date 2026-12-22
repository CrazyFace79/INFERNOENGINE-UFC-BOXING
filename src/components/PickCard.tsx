'use client'

import { ProcessedPick, SubscriptionPlan, PLAN_LIMITS } from '@/types'
import { formatPercentage, formatOdds, formatDate } from '@/lib/utils'

interface PickCardProps {
  pick: ProcessedPick
  userPlan: SubscriptionPlan
}

export function PickCard({ pick, userPlan }: PickCardProps) {
  const limits = PLAN_LIMITS[userPlan]
  const isGodmode = pick.pickType === 'GODMODE'

  // FREE users can't see GODMODE picks
  if (isGodmode && !limits.showGodmode) {
    return (
      <div className="border border-zinc-800 rounded-lg p-6 bg-zinc-900/50">
        <div className="text-center">
          <div className="text-orange-500 font-mono text-sm mb-2">🔒 GODMODE PICK</div>
          <div className="text-zinc-400 text-sm">
            Actualiza a PRO para ver picks GODMODE
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`border rounded-lg p-6 ${
      isGodmode
        ? 'border-orange-500/50 bg-orange-950/20'
        : 'border-zinc-700/50 bg-zinc-900/50'
    }`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className={`px-3 py-1 rounded-full text-xs font-mono font-semibold ${
          isGodmode
            ? 'bg-orange-500/20 text-orange-400'
            : 'bg-emerald-500/20 text-emerald-400'
        }`}>
          {pick.pickType}
        </div>
        <div className="text-xs text-zinc-500 font-mono">
          {pick.sport.toUpperCase()}
        </div>
      </div>

      {/* Event */}
      <div className="mb-4">
        <div className="text-xs text-zinc-500 mb-1">{formatDate(pick.eventDate)}</div>
        <div className="text-sm text-zinc-400">{pick.eventName}</div>
      </div>

      {/* Fighter */}
      <div className="mb-4">
        <div className="text-xl font-semibold text-white mb-1">
          {pick.fighter}
        </div>
        <div className="text-sm text-zinc-500">
          vs {pick.opponent}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div>
          <div className="text-xs text-zinc-500 mb-1">ODDS</div>
          <div className="font-mono text-lg text-white">{formatOdds(pick.odds)}</div>
        </div>
        <div>
          <div className="text-xs text-zinc-500 mb-1">EV</div>
          <div className={`font-mono text-lg ${
            pick.ev >= 0.06 ? 'text-orange-400' : 'text-emerald-400'
          }`}>
            +{formatPercentage(pick.ev)}
          </div>
        </div>
        <div>
          <div className="text-xs text-zinc-500 mb-1">CONF</div>
          <div className="font-mono text-lg text-white">{pick.confidence.toFixed(0)}%</div>
        </div>
      </div>

      {/* Stake - Only for PRO/ELITE */}
      {limits.showStake && pick.stake > 0 && (
        <div className="border-t border-zinc-800 pt-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500">STAKE RECOMENDADO</span>
            <span className={`font-mono text-lg font-semibold ${
              isGodmode ? 'text-orange-400' : 'text-emerald-400'
            }`}>
              {pick.stake.toFixed(1)}%
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
