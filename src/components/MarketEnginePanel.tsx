import { useState } from 'react';
import { DollarSign, TrendingUp, CheckCircle2, XCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MarketEnginePanelProps {
  pickType: 'COMBAT_READ' | 'VALUE_PLAY' | 'KILL_SHOT' | 'SKIP';
  betAllowed: boolean;
  blockReason?: string;
  ourProbability?: number;
  impliedProbability?: number;
  bestOdds?: number;
  bookmaker?: string;
  ev?: number;
  kelly?: number;
  edge?: number;
  bookmakerCount?: number;
  pinnacleIncluded?: boolean;
  className?: string;
}

const blockReasonLabels: Record<string, string> = {
  NO_MARKET: 'Sin mercado disponible',
  COMBAT_SCORE_TOO_LOW: 'Combat Score insuficiente',
  INSUFFICIENT_BOOKMAKERS: 'Pocas casas disponibles',
  EV_TOO_LOW: 'Valor esperado bajo',
  KELLY_TOO_LOW: 'Kelly insuficiente',
};

function pickLabel(pickType: MarketEnginePanelProps['pickType']) {
  switch (pickType) {
    case 'KILL_SHOT':
      return '🔥 KILL SHOT';
    case 'VALUE_PLAY':
      return '💰 VALUE PLAY';
    case 'SKIP':
      return '⏭️ SKIP';
    default:
      return '🧠 READ ONLY';
  }
}

export function MarketEnginePanel({
  pickType,
  betAllowed,
  blockReason,
  ourProbability,
  impliedProbability,
  bestOdds,
  bookmaker,
  ev,
  kelly,
  edge,
  bookmakerCount,
  pinnacleIncluded,
  className,
}: MarketEnginePanelProps) {
  const [expanded, setExpanded] = useState(false);

  const isKillShot = pickType === 'KILL_SHOT';
  const isValuePlay = pickType === 'VALUE_PLAY';
  const hasMarket = !blockReason || blockReason !== 'NO_MARKET';

  const badgeClass = isKillShot
    ? 'bg-primary/15 text-primary'
    : isValuePlay
      ? 'bg-success/15 text-success'
      : 'bg-muted/30 text-muted-foreground';

  const decisionClass = betAllowed ? 'text-success' : 'text-destructive';

  // Compact summary values
  const oddsStr = typeof bestOdds === 'number' ? `${bestOdds > 0 ? '+' : ''}${bestOdds}` : '—';
  const edgeStr = typeof edge === 'number' ? `${edge.toFixed(1)}%` : '—';

  return (
    <div className={cn('rounded-lg border border-border overflow-hidden bg-card', className)}>
      <button
        onClick={() => setExpanded(v => !v)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 bg-muted/20 hover:bg-muted/30 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <div className={cn('p-2 rounded', hasMarket ? 'bg-primary/10' : 'bg-muted/30')}>
            <DollarSign className={cn('w-4 h-4', hasMarket ? 'text-primary' : 'text-muted-foreground')} />
          </div>
          <div>
            <p className="text-[10px] tracking-wide text-muted-foreground">💰 DECISIÓN DE APUESTA (Market Engine)</p>
            <p className="text-sm font-semibold">{hasMarket ? 'Ver decisión de apuesta' : 'Sin mercado'}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className={cn('px-2 py-1 rounded text-[10px] font-medium', badgeClass)}>
            {pickLabel(pickType)}
          </span>

          <div className="hidden md:flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Cuota</p>
              <p className="text-xs font-medium tabular-nums">{oddsStr}</p>
              <p className="text-[10px] text-muted-foreground truncate max-w-[120px]">{bookmaker || '—'}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Edge</p>
              <p className={cn('text-xs font-medium tabular-nums', typeof edge === 'number' ? (edge >= 0 ? 'text-success' : 'text-destructive') : 'text-muted-foreground')}>
                {edgeStr}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {betAllowed ? (
              <CheckCircle2 className={cn('w-4 h-4', decisionClass)} />
            ) : (
              <XCircle className={cn('w-4 h-4', decisionClass)} />
            )}
            {expanded ? (
              <ChevronUp className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            )}
          </div>
        </div>
      </button>

      {expanded && (
        <div className="p-4 border-t border-border bg-background">
          {!hasMarket ? (
            <p className="text-sm text-muted-foreground">Sin mercado disponible para este combate.</p>
          ) : (
            <>
              {/* Decision */}
              <div className={cn('rounded-lg border border-border bg-muted/10 p-3 mb-4')}>
                <p className={cn('text-sm font-semibold', decisionClass)}>
                  {betAllowed ? 'APUESTA AUTORIZADA' : 'APUESTA NO RECOMENDADA'}
                </p>
                {blockReason && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {blockReasonLabels[blockReason] || blockReason}
                  </p>
                )}
              </div>

              {/* Metrics - compact grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                <div className="rounded bg-muted/10 p-3 text-center">
                  <p className="text-[10px] text-muted-foreground">NUESTRA PROB.</p>
                  <p className="text-lg font-bold tabular-nums">{ourProbability?.toFixed(1) ?? '—'}%</p>
                </div>
                <div className="rounded bg-muted/10 p-3 text-center">
                  <p className="text-[10px] text-muted-foreground">IMPLÍCITA</p>
                  <p className="text-lg font-bold tabular-nums">{impliedProbability?.toFixed(1) ?? '—'}%</p>
                </div>
                <div className="rounded bg-muted/10 p-3 text-center">
                  <p className="text-[10px] text-muted-foreground">MEJOR CUOTA</p>
                  <p className="text-lg font-bold tabular-nums">{oddsStr}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{bookmaker || '—'}</p>
                </div>
                <div className="rounded bg-muted/10 p-3 text-center">
                  <p className="text-[10px] text-muted-foreground">EDGE</p>
                  <p
                    className={cn(
                      'text-lg font-bold tabular-nums',
                      typeof edge === 'number' ? (edge >= 0 ? 'text-success' : 'text-destructive') : 'text-muted-foreground'
                    )}
                  >
                    {edgeStr}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded bg-muted/10 p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <TrendingUp className="w-4 h-4 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">EV</span>
                  </div>
                  <p className="text-xl font-bold tabular-nums">{typeof ev === 'number' ? `${ev.toFixed(1)}%` : '—'}</p>
                </div>
                <div className="rounded bg-muted/10 p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <DollarSign className="w-4 h-4 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">KELLY</span>
                  </div>
                  <p className="text-xl font-bold tabular-nums">{typeof kelly === 'number' ? `${kelly.toFixed(2)}%` : '—'}</p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <span>{bookmakerCount ?? 0} casas</span>
                  {pinnacleIncluded && (
                    <span className="px-1.5 py-0.5 rounded bg-success/15 text-success text-[10px]">✓ Pinnacle</span>
                  )}
                </div>
                <span>Market Engine v1.0</span>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
