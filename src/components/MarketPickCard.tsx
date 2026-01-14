import { DollarSign, Flame, AlertTriangle, Target } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { CombatScoreBar } from '@/components/CombatScoreBar';
import type { PickCard as PickCardType } from '@/types/combat';
import { cn } from '@/lib/utils';

interface MarketPickCardProps {
  pick: PickCardType;
  className?: string;
  style?: React.CSSProperties;
}

export function MarketPickCard({ pick, className, style }: MarketPickCardProps) {
  const { combatRead, valuePlay, pickType } = pick;

  if (!valuePlay || !valuePlay.market) return null;

  const isKillShot = pickType === 'KILL_SHOT';
  const isWinnerFighter1 = combatRead.winner === combatRead.fighter1.name;

  return (
    <div 
      className={cn(
        'card-inferno rounded-lg overflow-hidden animate-slide-up',
        isKillShot && 'ember-glow-strong',
        className
      )}
      style={style}
    >
      {/* Header */}
      <div className={cn(
        'px-4 py-3 border-b border-border flex items-center justify-between',
        isKillShot ? 'bg-primary/20' : 'bg-success/10'
      )}>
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
        <Badge 
          variant={isKillShot ? 'killShot' : 'valuePlay'} 
          className="flex items-center gap-1.5"
        >
          {isKillShot ? <Flame className="w-4 h-4" /> : <DollarSign className="w-4 h-4" />}
          {isKillShot ? 'KILL SHOT' : 'VALUE PLAY'}
        </Badge>
      </div>

      {/* Main Content */}
      <div className="p-4">
        {/* Fighters */}
        <div className="grid grid-cols-[1fr,auto,1fr] gap-4 items-center mb-4">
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
          <div className="text-2xl font-display text-muted-foreground">VS</div>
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

        {/* Market Data */}
        <div className="border-t border-border pt-4">
          <div className="grid grid-cols-3 gap-3 mb-3">
            <div className="text-center">
              <p className="stat-label mb-1">EV</p>
              <p className={cn(
                'font-mono text-xl font-bold',
                valuePlay.market.ev >= 8 ? 'text-primary' : 'text-success'
              )}>
                {valuePlay.market.ev.toFixed(1)}%
              </p>
            </div>
            <div className="text-center">
              <p className="stat-label mb-1">Kelly</p>
              <p className="font-mono text-xl font-bold text-foreground">
                {valuePlay.market.kelly.toFixed(2)}%
              </p>
            </div>
            <div className="text-center">
              <p className="stat-label mb-1">Edge</p>
              <p className={cn(
                'font-mono text-xl font-bold',
                valuePlay.market.edge > 0 ? 'text-success' : 'text-destructive'
              )}>
                +{valuePlay.market.edge.toFixed(1)}%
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
                  book.toLowerCase().includes('pinnacle') && 'bg-primary/20 text-primary font-semibold'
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
      </div>
    </div>
  );
}
