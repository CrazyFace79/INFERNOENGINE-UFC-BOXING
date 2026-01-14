import { useState, useMemo } from 'react';
import { Shield, Brain, DollarSign, Flame, Filter } from 'lucide-react';
import { PickCard } from '@/components/PickCard';
import { generateBoxingPicks } from '@/data/mock-fights';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { PickType } from '@/types/combat';

interface BoxingPageProps {
  adminMode: boolean;
}

type FilterType = 'ALL' | PickType;

export function BoxingPage({ adminMode }: BoxingPageProps) {
  const [filter, setFilter] = useState<FilterType>('ALL');
  const picks = useMemo(() => generateBoxingPicks(), []);

  const filteredPicks = useMemo(() => {
    if (filter === 'ALL') return picks;
    return picks.filter(p => p.pickType === filter);
  }, [picks, filter]);

  const counts = useMemo(() => ({
    all: picks.length,
    combatRead: picks.filter(p => p.pickType === 'COMBAT_READ').length,
    valuePlay: picks.filter(p => p.pickType === 'VALUE_PLAY').length,
    killShot: picks.filter(p => p.pickType === 'KILL_SHOT').length,
    skip: picks.filter(p => p.pickType === 'SKIP').length,
  }), [picks]);

  const filters: { type: FilterType; label: string; icon: typeof Shield; count: number }[] = [
    { type: 'ALL', label: 'Todos', icon: Filter, count: counts.all },
    { type: 'COMBAT_READ', label: 'Combat Read', icon: Brain, count: counts.combatRead },
    { type: 'VALUE_PLAY', label: 'Value', icon: DollarSign, count: counts.valuePlay },
    { type: 'KILL_SHOT', label: 'Kill Shot', icon: Flame, count: counts.killShot },
  ];

  return (
    <div className="min-h-screen pb-12">
      {/* Hero Header */}
      <div className="relative border-b border-border bg-gradient-to-b from-muted/50 to-background">
        <div className="container py-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 rounded-lg bg-primary/10 ember-glow">
              <Shield className="w-10 h-10 text-primary" />
            </div>
            <div>
              <h1 className="font-display text-5xl tracking-wider">
                BOXING<span className="text-primary">/BOXEO</span>
              </h1>
              <p className="text-muted-foreground mt-1">
                Combat Intelligence Engine — Análisis sin mercado
              </p>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-2">
            {filters.map((f) => {
              const Icon = f.icon;
              const isActive = filter === f.type;
              return (
                <Button
                  key={f.type}
                  variant={isActive ? 'default' : 'secondary'}
                  size="sm"
                  onClick={() => setFilter(f.type)}
                  className={cn(
                    'flex items-center gap-2',
                    isActive && 'ember-glow'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {f.label}
                  <span className={cn(
                    'ml-1 px-1.5 py-0.5 text-xs rounded',
                    isActive ? 'bg-background/20' : 'bg-muted'
                  )}>
                    {f.count}
                  </span>
                </Button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Picks Grid */}
      <div className="container mt-8">
        {filteredPicks.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-lg">
              No hay picks en esta categoría
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredPicks.map((pick, idx) => (
              <PickCard
                key={pick.id}
                pick={pick}
                style={{ animationDelay: `${idx * 100}ms` } as React.CSSProperties}
              />
            ))}
          </div>
        )}

        {/* Admin Mode Info */}
        {adminMode && (
          <div className="mt-8 p-4 border border-primary/30 rounded-lg bg-primary/5">
            <p className="text-sm text-muted-foreground">
              <span className="text-primary font-semibold">MODO PERSONAL ACTIVO</span>
              {' '}— Viendo todos los combat reads sin gating. {counts.all} peleas analizadas.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
