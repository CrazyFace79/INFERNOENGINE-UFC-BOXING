import { Brain, DollarSign, Flame, X, TrendingUp, AlertTriangle, Target } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { CombatScoreBar } from '@/components/CombatScoreBar';
import type { PickCard as PickCardType } from '@/types/combat';
import { cn } from '@/lib/utils';

interface PickCardProps {
  pick: PickCardType;
  className?: string;
  style?: React.CSSProperties;
}

export function PickCard({ pick, className, style }: PickCardProps) {
  const { combatRead, valuePlay, pickType, marketStatus } = pick;

  const getPickIcon = () => {
    switch (pickType) {
      case 'COMBAT_READ':
        return <Brain className="w-4 h-4" />;
      case 'VALUE_PLAY':
        return <DollarSign className="w-4 h-4" />;
      case 'KILL_SHOT':
        return <Flame className="w-4 h-4" />;
      case 'SKIP':
        return <X className="w-4 h-4" />;
    }
  };

  const getPickBadgeVariant = () => {
    switch (pickType) {
      case 'COMBAT_READ':
        return 'combatRead';
      case 'VALUE_PLAY':
        return 'valuePlay';
      case 'KILL_SHOT':
        return 'killShot';
      case 'SKIP':
        return 'skip';
    }
  };

  const getMarketStatusText = () => {
    switch (marketStatus) {
      case 'NO_MARKET':
        return 'Sin mercado';
      case 'NOT_BETTABLE':
        return 'No apostable';
      case 'BET_ALLOWED':
        return 'Apuesta permitida';
    }
  };

  const getMarketStatusClass = () => {
    switch (marketStatus) {
      case 'NO_MARKET':
        return 'text-muted-foreground';
      case 'NOT_BETTABLE':
        return 'text-destructive';
      case 'BET_ALLOWED':
        return 'text-success';
    }
  };

  const isWinnerFighter1 = combatRead.winner === combatRead.fighter1.name;

  return (
    <div 
      className={cn(
        'card-inferno rounded-lg overflow-hidden animate-slide-up',
        pickType === 'KILL_SHOT' && 'ember-glow-strong',
        className
      )}
      style={style}
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-wide">
            {combatRead.eventName}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {new Date(combatRead.eventDate).toLocaleDateString('es-ES', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
            })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={getPickBadgeVariant()} className="flex items-center gap-1.5">
            {getPickIcon()}
            {pickType.replace('_', ' ')}
          </Badge>
        </div>
      </div>

      {/* Fighters */}
      <div className="p-4">
        <div className="grid grid-cols-[1fr,auto,1fr] gap-4 items-center mb-4">
          {/* Fighter 1 */}
          <div className={cn(
            'fighter-card p-3 rounded-lg text-center',
            isWinnerFighter1 && 'fighter-winner'
          )}>
            <p className="font-display text-lg tracking-wide truncate">
              {combatRead.fighter1.name}
            </p>
            <p className="font-mono text-sm text-muted-foreground">
              {combatRead.fighter1.record}
            </p>
            {isWinnerFighter1 && (
              <Badge variant="success" className="mt-2 text-xs">
                <Target className="w-3 h-3 mr-1" />
                PICK
              </Badge>
            )}
          </div>

          {/* VS */}
          <div className="text-2xl font-display text-muted-foreground">VS</div>

          {/* Fighter 2 */}
          <div className={cn(
            'fighter-card p-3 rounded-lg text-center',
            !isWinnerFighter1 && 'fighter-winner'
          )}>
            <p className="font-display text-lg tracking-wide truncate">
              {combatRead.fighter2.name}
            </p>
            <p className="font-mono text-sm text-muted-foreground">
              {combatRead.fighter2.record}
            </p>
            {!isWinnerFighter1 && (
              <Badge variant="success" className="mt-2 text-xs">
                <Target className="w-3 h-3 mr-1" />
                PICK
              </Badge>
            )}
          </div>
        </div>

        {/* Combat Score */}
        <div className="mb-4">
          <CombatScoreBar score={combatRead.combatScore} />
        </div>

        {/* Likely Finish */}
        <div className="flex items-center justify-between mb-4 p-2 bg-muted/30 rounded">
          <span className="stat-label">Método probable</span>
          <span className="font-mono text-sm font-semibold text-primary">
            {combatRead.likelyFinish}
          </span>
        </div>

        {/* Reasoning */}
        <div className="space-y-1.5 mb-4">
          {combatRead.reasoning.map((reason, idx) => (
            <div key={idx} className="flex items-start gap-2 text-sm">
              <TrendingUp className="w-3.5 h-3.5 text-success mt-0.5 flex-shrink-0" />
              <span className="text-muted-foreground">{reason}</span>
            </div>
          ))}
        </div>

        {/* Market Data (if available) */}
        {valuePlay && valuePlay.market && (
          <div className="border-t border-border pt-4 mt-4">
            <div className="grid grid-cols-3 gap-3 mb-3">
              <div className="text-center">
                <p className="stat-label mb-1">EV</p>
                <p className={cn(
                  'font-mono text-lg font-bold',
                  valuePlay.market.ev >= 8 ? 'text-primary' : valuePlay.market.ev >= 6 ? 'text-success' : 'text-muted-foreground'
                )}>
                  {valuePlay.market.ev.toFixed(1)}%
                </p>
              </div>
              <div className="text-center">
                <p className="stat-label mb-1">Kelly</p>
                <p className="font-mono text-lg font-bold text-foreground">
                  {valuePlay.market.kelly.toFixed(2)}%
                </p>
              </div>
              <div className="text-center">
                <p className="stat-label mb-1">Edge</p>
                <p className={cn(
                  'font-mono text-lg font-bold',
                  valuePlay.market.edge > 0 ? 'text-success' : 'text-destructive'
                )}>
                  {valuePlay.market.edge > 0 ? '+' : ''}{valuePlay.market.edge.toFixed(1)}%
                </p>
              </div>
            </div>

            {/* Bookmakers */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {valuePlay.market.bookmakers.map((book, idx) => (
                <span
                  key={idx}
                  className={cn(
                    'text-xs px-2 py-0.5 rounded bg-muted',
                    book.toLowerCase().includes('pinnacle') && 'bg-primary/20 text-primary'
                  )}
                >
                  {book}
                </span>
              ))}
            </div>

            {/* Block Reason */}
            {valuePlay.blockReason && (
              <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-2 rounded">
                <AlertTriangle className="w-4 h-4" />
                <span>{valuePlay.blockReason}</span>
              </div>
            )}
          </div>
        )}

        {/* Market Status */}
        <div className="flex items-center justify-between pt-3 border-t border-border">
          <span className="stat-label">Estado</span>
          <span className={cn('text-sm font-medium', getMarketStatusClass())}>
            {getMarketStatusText()}
          </span>
        </div>
      </div>
    </div>
  );
}
