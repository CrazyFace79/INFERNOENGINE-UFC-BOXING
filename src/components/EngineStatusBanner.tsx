'use client'

import { EngineStatus } from '@/types'

interface EngineStatusBannerProps {
  status: EngineStatus
}

export function EngineStatusBanner({ status }: EngineStatusBannerProps) {
  const config = {
    ACTIVE: {
      bg: 'bg-emerald-950/50 border-emerald-500/30',
      dot: 'bg-emerald-500',
      text: 'text-emerald-400',
      label: 'ENGINE ACTIVE',
      message: 'Picks con edge real disponibles',
    },
    PARTIAL: {
      bg: 'bg-amber-950/50 border-amber-500/30',
      dot: 'bg-amber-500',
      text: 'text-amber-400',
      label: 'ENGINE PARTIAL',
      message: 'Solo picks VALUE disponibles hoy',
    },
    DOWN: {
      bg: 'bg-zinc-900/50 border-zinc-700/30',
      dot: 'bg-zinc-500',
      text: 'text-zinc-400',
      label: 'ENGINE DOWN',
      message: 'No hay picks con edge suficiente hoy. Esto NO es un error.',
    },
  }

  const { bg, dot, text, label, message } = config[status]

  return (
    <div className={`border rounded-lg p-4 ${bg}`}>
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className={`w-3 h-3 rounded-full ${dot}`} />
          {status === 'ACTIVE' && (
            <div className={`absolute inset-0 w-3 h-3 rounded-full ${dot} animate-ping`} />
          )}
        </div>
        <div>
          <div className={`font-mono text-sm font-semibold ${text}`}>
            {label}
          </div>
          <div className="text-sm text-zinc-400">
            {message}
          </div>
        </div>
      </div>
    </div>
  )
}
