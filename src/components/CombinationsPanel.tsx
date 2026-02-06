import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Zap,
  Shield,
  Scale,
  Trophy,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Target,
  Percent,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Combination, CombinationEngineOutput } from '@/engines/combinationEngine';
import { formatCombinationDisplay } from '@/engines/combinationEngine';

interface CombinationsPanelProps {
  data: CombinationEngineOutput;
  className?: string;
}

function CombinationCard({ combo, isBest = false }: { combo: Combination; isBest?: boolean }) {
  const [expanded, setExpanded] = useState(isBest);
  const display = formatCombinationDisplay(combo);

  return (
    <div
      className={cn(
        'rounded-lg border overflow-hidden transition-all',
        isBest ? 'border-primary bg-primary/5' : 'border-border bg-card',
      )}
    >
      <button
        onClick={() => setExpanded(v => !v)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 hover:bg-muted/20 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          {combo.type === 'AGGRESSIVE' && <Zap className="w-5 h-5 text-destructive" />}
          {combo.type === 'BALANCED' && <Scale className="w-5 h-5 text-warning" />}
          {combo.type === 'CONSERVATIVE' && <Shield className="w-5 h-5 text-success" />}
          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold">{display.title}</p>
              {isBest && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-primary text-primary-foreground">
                  ⭐ MEJOR
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {combo.picks.length} picks · Cuota {combo.combinedOdds.toFixed(2)}x
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className={cn('px-2 py-1 rounded text-[10px] font-medium', display.badgeClass)}>
            {display.badge}
          </span>
          <div className="hidden md:block text-right">
            <p className="text-xs text-muted-foreground">EV</p>
            <p
              className={cn(
                'text-sm font-bold tabular-nums',
                combo.expectedValue >= 0 ? 'text-success' : 'text-destructive',
              )}
            >
              {combo.expectedValue >= 0 ? '+' : ''}
              {(combo.expectedValue * 100).toFixed(1)}%
            </p>
          </div>
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="p-4 border-t border-border bg-background">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            <div className="rounded bg-muted/20 p-3 text-center">
              <p className="text-[10px] text-muted-foreground">CUOTA COMBINADA</p>
              <p className="text-lg font-bold tabular-nums">{combo.combinedOdds.toFixed(2)}x</p>
            </div>
            <div className="rounded bg-muted/20 p-3 text-center">
              <p className="text-[10px] text-muted-foreground">PROBABILIDAD</p>
              <p className="text-lg font-bold tabular-nums">
                {(combo.combinedProbability * 100).toFixed(1)}%
              </p>
            </div>
            <div className="rounded bg-muted/20 p-3 text-center">
              <p className="text-[10px] text-muted-foreground">CONFIANZA</p>
              <p
                className={cn(
                  'text-lg font-bold tabular-nums',
                  combo.confidenceScore >= 70
                    ? 'text-success'
                    : combo.confidenceScore >= 50
                      ? 'text-warning'
                      : 'text-muted-foreground',
                )}
              >
                {combo.confidenceScore}/100
              </p>
            </div>
            <div className="rounded bg-muted/20 p-3 text-center">
              <p className="text-[10px] text-muted-foreground">STAKE SUGERIDO</p>
              <p className="text-lg font-bold tabular-nums">{combo.suggestedStake}u</p>
            </div>
          </div>

          {/* Picks List */}
          <div className="mb-4">
            <p className="text-[10px] font-medium text-muted-foreground mb-2">PICKS INCLUIDOS</p>
            <div className="space-y-2">
              {combo.picks.map((pick, i) => (
                <div
                  key={pick.fightId}
                  className="flex items-center justify-between p-2 rounded bg-muted/10 border border-border"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{pick.fighterName}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {pick.weightClass || 'N/D'} · CIE {pick.cieScore}/120
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-right">
                    <div>
                      <p className="text-xs text-muted-foreground">Cuota</p>
                      <p className="text-sm font-mono font-bold">
                        {pick.odds > 0 ? '+' : ''}
                        {pick.odds}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Edge</p>
                      <p className="text-sm font-mono font-bold text-success">
                        +{pick.edge.toFixed(1)}%
                      </p>
                    </div>
                    <span
                      className={cn(
                        'px-1.5 py-0.5 rounded text-[10px] font-medium',
                        pick.pickType === 'KILL_SHOT'
                          ? 'bg-primary/15 text-primary'
                          : 'bg-success/15 text-success',
                      )}
                    >
                      {pick.pickType === 'KILL_SHOT' ? '🔥 KS' : '💰 VP'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Reasoning */}
          <div className="mb-4">
            <p className="text-[10px] font-medium text-muted-foreground mb-2">RAZONAMIENTO</p>
            <ul className="space-y-1">
              {combo.reasoning.map((reason, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="w-3 h-3 text-success" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Potential Return */}
          <div className="rounded-lg bg-primary/10 border border-primary/30 p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium">Retorno potencial</span>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Por {combo.suggestedStake}u apostada</p>
                <p className="text-xl font-bold text-primary tabular-nums">
                  {(combo.potentialReturn * combo.suggestedStake).toFixed(2)}u
                </p>
              </div>
            </div>
          </div>

          {/* Risk Warning */}
          {combo.riskScore >= 60 && (
            <div className="mt-3 flex items-center gap-2 p-2 rounded bg-warning/10 border border-warning/30">
              <AlertTriangle className="w-4 h-4 text-warning" />
              <p className="text-xs text-warning">
                Riesgo elevado ({combo.riskScore}%) - Gestiona tu bankroll con cuidado
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function CombinationsPanel({ data, className }: CombinationsPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'best' | 'aggressive' | 'balanced' | 'conservative'>('best');

  const totalCombos =
    data.aggressiveCombos.length + data.balancedCombos.length + data.conservativeCombos.length;

  if (data.qualifyingPicks < 2) {
    return (
      <div className={cn('rounded-lg border border-border bg-card p-4', className)}>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded bg-muted/30">
            <Target className="w-5 h-5 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-semibold">Combinaciones no disponibles</p>
            <p className="text-xs text-muted-foreground">
              Se necesitan al menos 2 picks con edge suficiente ({data.qualifyingPicks}/2)
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('rounded-lg border border-border overflow-hidden bg-card', className)}>
      {/* Header */}
      <button
        onClick={() => setExpanded(v => !v)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 bg-muted/20 hover:bg-muted/30 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded bg-primary/10">
            <Zap className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-[10px] tracking-wide text-muted-foreground">
              COMBINATION ENGINE v1.0
            </p>
            <p className="text-sm font-semibold">
              🎯 {totalCombos} combinaciones óptimas generadas
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-4 text-xs">
            <div>
              <span className="text-muted-foreground">Picks:</span>
              <span className="ml-1 font-mono font-bold">
                {data.qualifyingPicks}/{data.totalPicksAnalyzed}
              </span>
            </div>
            {data.bestOverall && (
              <div>
                <span className="text-muted-foreground">Mejor EV:</span>
                <span className="ml-1 font-mono font-bold text-success">
                  +{(data.bestOverall.expectedValue * 100).toFixed(1)}%
                </span>
              </div>
            )}
          </div>
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="p-4 border-t border-border bg-background">
          {/* Tabs */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            {[
              { id: 'best', label: '⭐ Mejor', count: data.bestOverall ? 1 : 0 },
              { id: 'aggressive', label: '🔥 Agresivos', count: data.aggressiveCombos.length },
              { id: 'balanced', label: '⚖️ Equilibrados', count: data.balancedCombos.length },
              { id: 'conservative', label: '🛡️ Seguros', count: data.conservativeCombos.length },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={cn(
                  'px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap',
                  activeTab === tab.id
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted/30 text-muted-foreground hover:bg-muted/50',
                )}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="space-y-3">
            {activeTab === 'best' && data.bestOverall && (
              <CombinationCard combo={data.bestOverall} isBest />
            )}

            {activeTab === 'aggressive' &&
              data.aggressiveCombos.map(combo => <CombinationCard key={combo.id} combo={combo} />)}

            {activeTab === 'balanced' &&
              data.balancedCombos.map(combo => <CombinationCard key={combo.id} combo={combo} />)}

            {activeTab === 'conservative' &&
              data.conservativeCombos.map(combo => <CombinationCard key={combo.id} combo={combo} />)}

            {activeTab !== 'best' &&
              ((activeTab === 'aggressive' && data.aggressiveCombos.length === 0) ||
                (activeTab === 'balanced' && data.balancedCombos.length === 0) ||
                (activeTab === 'conservative' && data.conservativeCombos.length === 0)) && (
                <div className="text-center py-8 text-muted-foreground">
                  <p className="text-sm">No hay combinaciones de este tipo disponibles</p>
                </div>
              )}
          </div>

          {/* Footer */}
          <div className="mt-4 pt-3 border-t border-border text-center">
            <p className="text-[10px] text-muted-foreground">
              Combination Engine v1.0 · Basado en CIE Score, Edge y Confianza de datos
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
