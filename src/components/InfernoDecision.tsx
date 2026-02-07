import { CheckCircle, XCircle, AlertTriangle, Eye, TrendingDown, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { DecisionState, MarketTrap } from '@/engines/infernoDecisionEngine';

interface InfernoDecisionProps {
  decision: DecisionState | string;
  reason: string;
  reasons?: string[];
  discardedReasons?: string[];
  marketTrap?: MarketTrap | null;
  fighterName?: string;
  className?: string;
  compact?: boolean;
}

// Map any legacy decision states
function normalizeDecision(decision: string): DecisionState {
  if (decision === 'APOSTAR') return 'APOSTAR';
  if (decision === 'OBSERVAR') return 'OBSERVAR';
  return 'NO_TOCAR'; // NO_APOSTAR, NO_TOCAR, anything else
}

const decisionConfig: Record<DecisionState, {
  icon: typeof CheckCircle;
  label: string;
  bgClass: string;
  textClass: string;
  iconClass: string;
  emoji: string;
}> = {
  APOSTAR: {
    icon: CheckCircle,
    label: 'APOSTAR',
    bgClass: 'bg-success/20 border-success/50',
    textClass: 'text-success',
    iconClass: 'text-success',
    emoji: '🟢',
  },
  OBSERVAR: {
    icon: Eye,
    label: 'OBSERVAR',
    bgClass: 'bg-warning/20 border-warning/50',
    textClass: 'text-warning',
    iconClass: 'text-warning',
    emoji: '🟡',
  },
  NO_TOCAR: {
    icon: XCircle,
    label: 'SIN EDGE AÚN',
    bgClass: 'bg-destructive/20 border-destructive/50',
    textClass: 'text-destructive',
    iconClass: 'text-destructive',
    emoji: '🔴',
  },
};

const trapTypeLabels: Record<string, { icon: typeof AlertTriangle; label: string }> = {
  FAVORITO_INFLADO: { icon: TrendingDown, label: '⚠️ FAVORITO INFLADO' },
  STEAM_FALSO: { icon: AlertTriangle, label: '⚠️ STEAM FALSO' },
  MOVIMIENTO_SOSPECHOSO: { icon: AlertTriangle, label: '⚠️ MOVIMIENTO SOSPECHOSO' },
  CUOTA_ANZUELO: { icon: Shield, label: '⚠️ CUOTA ANZUELO' },
};

export function InfernoDecision({
  decision: rawDecision,
  reason,
  reasons = [],
  discardedReasons = [],
  marketTrap,
  fighterName,
  className,
  compact = false,
}: InfernoDecisionProps) {
  const decision = normalizeDecision(rawDecision);
  const config = decisionConfig[decision];
  const Icon = config.icon;

  if (compact) {
    return (
      <div className={cn(
        'flex items-center gap-2 px-3 py-2 rounded-lg border',
        config.bgClass,
        className
      )}>
        <span className="text-lg">{config.emoji}</span>
        <span className={cn('font-display text-sm tracking-wide', config.textClass)}>
          {config.label}
        </span>
      </div>
    );
  }

  return (
    <div className={cn(
      'rounded-lg border-2 overflow-hidden',
      config.bgClass,
      className
    )}>
      {/* Header */}
      <div className="px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={cn('p-2 rounded-lg', config.bgClass)}>
            <Icon className={cn('w-6 h-6', config.iconClass)} />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
              DECISIÓN DEL SISTEMA
            </p>
            <p className={cn('font-display text-2xl tracking-wide', config.textClass)}>
              {config.emoji} {config.label}
            </p>
          </div>
        </div>
        {fighterName && decision === 'APOSTAR' && (
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Pick</p>
            <p className="font-display text-lg text-primary">{fighterName}</p>
          </div>
        )}
      </div>

      {/* Main Reason */}
      <div className="px-4 py-3 border-t border-border/50 bg-background/30">
        <p className="text-sm font-medium">{reason}</p>
      </div>

      {/* Market Trap Warning */}
      {marketTrap && (
        <div className="px-4 py-3 border-t border-destructive/30 bg-destructive/10">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-destructive mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-destructive">
                {trapTypeLabels[marketTrap.type]?.label || marketTrap.type}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {marketTrap.explanation}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Additional Reasons (APOSTAR only) */}
      {reasons.length > 0 && decision === 'APOSTAR' && (
        <div className="px-4 py-3 border-t border-border/50">
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground mb-2">
            Factores positivos
          </p>
          <ul className="space-y-1">
            {reasons.map((r, i) => (
              <li key={i} className="flex items-center gap-2 text-xs">
                <CheckCircle className="w-3 h-3 text-success" />
                <span className="text-muted-foreground">{r}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Discarded Reasons (NO_TOCAR / OBSERVAR) */}
      {discardedReasons.length > 0 && decision !== 'APOSTAR' && (
        <div className="px-4 py-3 border-t border-border/50 bg-muted/10">
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground mb-2">
            {decision === 'OBSERVAR' ? 'Razones para observar' : 'Qué falta para apostar'}
          </p>
          <ul className="space-y-1">
            {discardedReasons.map((r, i) => (
              <li key={i} className="flex items-center gap-2 text-xs">
                <XCircle className={cn('w-3 h-3', decision === 'OBSERVAR' ? 'text-warning' : 'text-destructive')} />
                <span className="text-muted-foreground">{r}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Authority Footer */}
      {decision === 'NO_TOCAR' && (
        <div className="px-4 py-2 border-t border-border/50 bg-muted/20">
          <p className="text-[10px] text-muted-foreground text-center italic">
            Sin edge suficiente — esperando confirmación de mercado
          </p>
        </div>
      )}
    </div>
  );
}
