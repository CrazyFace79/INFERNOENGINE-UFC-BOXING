import { TrendingUp, TrendingDown, Shield, Zap, Target, AlertTriangle } from 'lucide-react';
import type { Fighter } from '@/types/combat';
import { cn } from '@/lib/utils';

interface FighterBreakdownProps {
  fighter: Fighter;
  isWinner: boolean;
  combatScore: number;
}

export function FighterBreakdown({ fighter, isWinner, combatScore }: FighterBreakdownProps) {
  const totalWins = fighter.wins.total || 1;
  const totalLosses = fighter.losses.total || 1;
  
  const koRate = Math.round((fighter.wins.ko / totalWins) * 100);
  const subRate = Math.round((fighter.wins.sub / totalWins) * 100);
  const decRate = Math.round((fighter.wins.dec / totalWins) * 100);
  
  const koLossRate = fighter.losses.total > 0 ? Math.round((fighter.losses.ko / totalLosses) * 100) : 0;
  const subLossRate = fighter.losses.total > 0 ? Math.round((fighter.losses.sub / totalLosses) * 100) : 0;
  
  // Determine strengths
  const strengths: string[] = [];
  if (koRate > 40) strengths.push('Poder de KO');
  if (subRate > 30) strengths.push('Grappling dominante');
  if (fighter.streak >= 3) strengths.push('Momentum fuerte');
  if (fighter.losses.ko === 0 && fighter.losses.sub === 0) strengths.push('Nunca finalizado');
  if (fighter.age >= 24 && fighter.age <= 32) strengths.push('Edad prime');
  if (decRate > 50) strengths.push('Cardio/Volumen');
  
  // Determine weaknesses
  const weaknesses: string[] = [];
  if (koLossRate > 30) weaknesses.push('Mandíbula frágil');
  if (subLossRate > 30) weaknesses.push('Vulnerable al suelo');
  if (fighter.streak <= -2) weaknesses.push('Mala racha');
  if (fighter.age >= 35) weaknesses.push('Desgaste/Edad');
  if (fighter.losses.ko >= 3) weaknesses.push('Daño acumulado');
  
  // Recent form
  const lastThree = fighter.lastFights.slice(0, 3);
  
  return (
    <div className={cn(
      'p-4 rounded-lg border transition-all',
      isWinner 
        ? 'border-primary/50 bg-primary/5' 
        : 'border-border bg-muted/30'
    )}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className={cn(
            'font-display text-lg tracking-wide',
            isWinner && 'text-primary'
          )}>
            {fighter.name}
          </p>
          {fighter.nickname && (
            <p className="text-xs text-muted-foreground">"{fighter.nickname}"</p>
          )}
        </div>
        <div className="text-right">
          <p className="font-mono text-sm">{fighter.record}</p>
          <p className="text-xs text-muted-foreground">{fighter.age} años</p>
        </div>
      </div>
      
      {/* Combat Score Mini */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-xs mb-1">
          <span className="stat-label">Combat Score</span>
          <span className={cn(
            'font-mono font-bold',
            combatScore >= 70 ? 'text-primary' : combatScore >= 60 ? 'text-success' : 'text-muted-foreground'
          )}>
            {combatScore}
          </span>
        </div>
        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
          <div 
            className={cn(
              'h-full rounded-full transition-all',
              combatScore >= 70 ? 'bg-primary' : combatScore >= 60 ? 'bg-success' : 'bg-muted-foreground'
            )}
            style={{ width: `${combatScore}%` }}
          />
        </div>
      </div>
      
      {/* Victory Methods */}
      <div className="mb-3">
        <p className="stat-label mb-2 flex items-center gap-1">
          <Zap className="w-3 h-3" />
          Victorias por método
        </p>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-muted/50 rounded p-1.5">
            <p className="text-xs text-muted-foreground">KO/TKO</p>
            <p className={cn(
              'font-mono text-sm font-bold',
              koRate > 40 && 'text-primary'
            )}>
              {koRate}%
            </p>
          </div>
          <div className="bg-muted/50 rounded p-1.5">
            <p className="text-xs text-muted-foreground">SUB</p>
            <p className={cn(
              'font-mono text-sm font-bold',
              subRate > 30 && 'text-success'
            )}>
              {subRate}%
            </p>
          </div>
          <div className="bg-muted/50 rounded p-1.5">
            <p className="text-xs text-muted-foreground">DEC</p>
            <p className="font-mono text-sm font-bold">{decRate}%</p>
          </div>
        </div>
      </div>
      
      {/* Loss Methods (if any) */}
      {fighter.losses.total > 0 && (
        <div className="mb-3">
          <p className="stat-label mb-2 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            Derrotas por método
          </p>
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className={cn(
              'rounded p-1.5',
              koLossRate > 30 ? 'bg-destructive/20' : 'bg-muted/50'
            )}>
              <p className="text-xs text-muted-foreground">KO/TKO</p>
              <p className={cn(
                'font-mono text-sm font-bold',
                koLossRate > 30 && 'text-destructive'
              )}>
                {koLossRate}%
              </p>
            </div>
            <div className={cn(
              'rounded p-1.5',
              subLossRate > 30 ? 'bg-destructive/20' : 'bg-muted/50'
            )}>
              <p className="text-xs text-muted-foreground">SUB</p>
              <p className={cn(
                'font-mono text-sm font-bold',
                subLossRate > 30 && 'text-destructive'
              )}>
                {subLossRate}%
              </p>
            </div>
          </div>
        </div>
      )}
      
      {/* Strengths */}
      {strengths.length > 0 && (
        <div className="mb-3">
          <p className="stat-label mb-1.5 flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-success" />
            Fortalezas
          </p>
          <div className="flex flex-wrap gap-1">
            {strengths.map((s, i) => (
              <span key={i} className="text-xs px-2 py-0.5 rounded bg-success/20 text-success">
                {s}
              </span>
            ))}
          </div>
        </div>
      )}
      
      {/* Weaknesses */}
      {weaknesses.length > 0 && (
        <div className="mb-3">
          <p className="stat-label mb-1.5 flex items-center gap-1">
            <TrendingDown className="w-3 h-3 text-destructive" />
            Debilidades
          </p>
          <div className="flex flex-wrap gap-1">
            {weaknesses.map((w, i) => (
              <span key={i} className="text-xs px-2 py-0.5 rounded bg-destructive/20 text-destructive">
                {w}
              </span>
            ))}
          </div>
        </div>
      )}
      
      {/* Recent Form */}
      <div>
        <p className="stat-label mb-1.5 flex items-center gap-1">
          <Target className="w-3 h-3" />
          Últimas peleas
        </p>
        <div className="space-y-1">
          {lastThree.map((fight, i) => (
            <div key={i} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className={cn(
                  'w-4 h-4 rounded flex items-center justify-center font-bold text-[10px]',
                  fight.result === 'W' ? 'bg-success/20 text-success' : 'bg-destructive/20 text-destructive'
                )}>
                  {fight.result}
                </span>
                <span className="text-muted-foreground truncate max-w-[100px]">
                  {fight.opponent}
                </span>
              </div>
              <span className="font-mono text-muted-foreground">
                {fight.method} R{fight.round}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
