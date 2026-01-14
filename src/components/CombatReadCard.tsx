import { Brain, Target, TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { FighterBreakdown } from '@/components/FighterBreakdown';
import { CombatScoreBar } from '@/components/CombatScoreBar';
import type { PickCard as PickCardType } from '@/types/combat';
import { cn } from '@/lib/utils';

interface CombatReadCardProps {
  pick: PickCardType;
  className?: string;
  style?: React.CSSProperties;
}

export function CombatReadCard({ pick, className, style }: CombatReadCardProps) {
  const { combatRead } = pick;
  const isWinnerFighter1 = combatRead.winner === combatRead.fighter1.name;
  
  // Calculate scores for both fighters (approximate from combat read)
  const winnerScore = combatRead.combatScore;
  const loserScore = Math.max(30, winnerScore - 15 - Math.floor(Math.random() * 10));

  return (
    <div 
      className={cn(
        'card-inferno rounded-lg overflow-hidden animate-slide-up',
        className
      )}
      style={style}
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-border flex items-center justify-between bg-muted/20">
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
        <Badge variant="combatRead" className="flex items-center gap-1.5">
          <Brain className="w-4 h-4" />
          COMBAT READ
        </Badge>
      </div>

      {/* Fighter Comparison */}
      <div className="p-4">
        <div className="grid md:grid-cols-2 gap-4 mb-4">
          <FighterBreakdown 
            fighter={combatRead.fighter1} 
            isWinner={isWinnerFighter1}
            combatScore={isWinnerFighter1 ? winnerScore : loserScore}
          />
          <FighterBreakdown 
            fighter={combatRead.fighter2} 
            isWinner={!isWinnerFighter1}
            combatScore={!isWinnerFighter1 ? winnerScore : loserScore}
          />
        </div>

        {/* CIE Projection */}
        <div className="border-t border-border pt-4">
          <div className="flex items-center gap-2 mb-3">
            <Target className="w-5 h-5 text-primary" />
            <span className="font-display text-lg tracking-wide">PROYECCIÓN CIE</span>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="text-center p-3 rounded-lg bg-primary/10 border border-primary/30">
              <p className="stat-label mb-1">Ganador proyectado</p>
              <p className="font-display text-xl text-primary">{combatRead.winner}</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <p className="stat-label mb-1">Método probable</p>
              <p className="font-mono text-lg font-semibold">{combatRead.likelyFinish}</p>
            </div>
          </div>

          {/* Combat Score */}
          <div className="mb-4">
            <CombatScoreBar score={combatRead.combatScore} showLabel />
          </div>

          {/* Reasoning */}
          <div className="space-y-1.5">
            <p className="stat-label mb-2">Factores clave</p>
            {combatRead.reasoning.map((reason, idx) => (
              <div key={idx} className="flex items-start gap-2 text-sm">
                <TrendingUp className="w-3.5 h-3.5 text-success mt-0.5 flex-shrink-0" />
                <span className="text-muted-foreground">{reason}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
