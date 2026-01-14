import { DollarSign, TrendingUp, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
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
  const isKillShot = pickType === 'KILL_SHOT';
  const isValuePlay = pickType === 'VALUE_PLAY';
  const hasMarket = !blockReason || blockReason !== 'NO_MARKET';

  if (!hasMarket) {
    return (
      <div className={cn("p-4 rounded-lg border border-border bg-muted/20", className)}>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-muted">
            <DollarSign className="w-5 h-5 text-muted-foreground" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-muted-foreground">💰 DECISIÓN DE APUESTA</h3>
            <p className="text-xs text-muted-foreground">Sin mercado disponible para este combate</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "p-4 rounded-lg border",
      isKillShot ? "bg-primary/5 border-primary/30" : 
      isValuePlay ? "bg-success/5 border-success/30" :
      "bg-muted/20 border-border",
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={cn(
            "p-2 rounded-lg",
            isKillShot ? "bg-primary/20" : isValuePlay ? "bg-success/20" : "bg-muted"
          )}>
            <DollarSign className={cn(
              "w-5 h-5",
              isKillShot ? "text-primary" : isValuePlay ? "text-success" : "text-muted-foreground"
            )} />
          </div>
          <div>
            <h3 className="font-semibold text-sm">💰 DECISIÓN DE APUESTA (Market Engine)</h3>
            <p className="text-xs text-muted-foreground">Evaluación de valor de mercado</p>
          </div>
        </div>
        <span className={cn(
          "px-3 py-1 rounded-full text-xs font-bold",
          isKillShot ? "bg-primary text-primary-foreground" :
          isValuePlay ? "bg-success text-success-foreground" :
          "bg-muted text-muted-foreground"
        )}>
          {pickType === 'KILL_SHOT' ? '🔥 KILL SHOT' :
           pickType === 'VALUE_PLAY' ? '💰 VALUE PLAY' :
           pickType === 'SKIP' ? '⏭️ SKIP' : '🧠 READ ONLY'}
        </span>
      </div>

      {/* Bet Decision */}
      <div className={cn(
        "p-3 rounded-lg mb-4 flex items-center gap-3",
        betAllowed ? "bg-success/10" : "bg-destructive/10"
      )}>
        {betAllowed ? (
          <CheckCircle2 className="w-5 h-5 text-success" />
        ) : (
          <XCircle className="w-5 h-5 text-destructive" />
        )}
        <div>
          <p className={cn("font-semibold", betAllowed ? "text-success" : "text-destructive")}>
            {betAllowed ? 'APUESTA AUTORIZADA' : 'APUESTA NO RECOMENDADA'}
          </p>
          {blockReason && (
            <p className="text-xs text-muted-foreground">
              {blockReasonLabels[blockReason] || blockReason}
            </p>
          )}
        </div>
      </div>

      {/* Market Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <div className="p-3 bg-background rounded-lg text-center">
          <p className="text-xs text-muted-foreground">NUESTRA PROB.</p>
          <p className="text-xl font-bold">{ourProbability?.toFixed(1)}%</p>
        </div>
        <div className="p-3 bg-background rounded-lg text-center">
          <p className="text-xs text-muted-foreground">IMPLÍCITA</p>
          <p className="text-xl font-bold">{impliedProbability?.toFixed(1)}%</p>
        </div>
        <div className="p-3 bg-background rounded-lg text-center">
          <p className="text-xs text-muted-foreground">MEJOR CUOTA</p>
          <p className={cn(
            "text-xl font-bold",
            (bestOdds || 0) > 0 ? "text-success" : ""
          )}>
            {bestOdds && bestOdds > 0 ? '+' : ''}{bestOdds}
          </p>
          <p className="text-xs text-muted-foreground">{bookmaker}</p>
        </div>
        <div className="p-3 bg-background rounded-lg text-center">
          <p className="text-xs text-muted-foreground">EDGE</p>
          <p className={cn(
            "text-xl font-bold",
            (edge || 0) > 0 ? "text-success" : "text-destructive"
          )}>
            {edge?.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* EV & Kelly */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className={cn(
          "p-3 rounded-lg border",
          (ev || 0) >= 8 ? "bg-primary/10 border-primary/30" : 
          (ev || 0) >= 6 ? "bg-success/10 border-success/30" :
          "bg-muted/30 border-border"
        )}>
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">EXPECTED VALUE</span>
          </div>
          <p className={cn(
            "text-2xl font-bold",
            (ev || 0) >= 8 ? "text-primary" : (ev || 0) >= 6 ? "text-success" : ""
          )}>
            {ev?.toFixed(1)}%
          </p>
        </div>
        <div className={cn(
          "p-3 rounded-lg border",
          (kelly || 0) >= 2 ? "bg-success/10 border-success/30" : "bg-muted/30 border-border"
        )}>
          <div className="flex items-center gap-2 mb-1">
            <DollarSign className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">KELLY CRITERION</span>
          </div>
          <p className="text-2xl font-bold">{kelly?.toFixed(2)}%</p>
        </div>
      </div>

      {/* Market Info */}
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <span>{bookmakerCount} casas analizadas</span>
          {pinnacleIncluded && (
            <span className="px-1.5 py-0.5 bg-success/20 text-success rounded text-xs">
              ✓ Pinnacle
            </span>
          )}
        </div>
        <span>Market Engine v1.0</span>
      </div>
    </div>
  );
}
