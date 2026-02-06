import { AlertTriangle, TrendingDown, Shield, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { MarketTrap } from '@/engines/infernoDecisionEngine';

interface MarketTrapAlertProps {
  trap: MarketTrap;
  className?: string;
}

const trapConfig: Record<string, {
  icon: typeof AlertTriangle;
  label: string;
  description: string;
}> = {
  FAVORITO_INFLADO: {
    icon: TrendingDown,
    label: 'FAVORITO INFLADO',
    description: 'La cuota del favorito ha bajado más de lo justificado por el análisis real',
  },
  STEAM_FALSO: {
    icon: Activity,
    label: 'STEAM FALSO',
    description: 'Movimiento de línea sin respaldo suficiente de casas de apuestas',
  },
  MOVIMIENTO_SOSPECHOSO: {
    icon: AlertTriangle,
    label: 'MOVIMIENTO SOSPECHOSO',
    description: 'Cambio extremo en cuotas que contradice el análisis técnico',
  },
  CUOTA_ANZUELO: {
    icon: Shield,
    label: 'CUOTA ANZUELO',
    description: 'Cuota atractiva diseñada para atraer apuestas en selección débil',
  },
};

export function MarketTrapAlert({ trap, className }: MarketTrapAlertProps) {
  const config = trapConfig[trap.type] || {
    icon: AlertTriangle,
    label: trap.type,
    description: '',
  };
  const Icon = config.icon;

  return (
    <div className={cn(
      'rounded-lg border-2 overflow-hidden',
      trap.severity === 'critical' 
        ? 'bg-destructive/15 border-destructive/50' 
        : 'bg-warning/15 border-warning/50',
      className
    )}>
      <div className="px-4 py-3 flex items-start gap-3">
        <div className={cn(
          'p-2 rounded-lg',
          trap.severity === 'critical' ? 'bg-destructive/20' : 'bg-warning/20'
        )}>
          <Icon className={cn(
            'w-5 h-5',
            trap.severity === 'critical' ? 'text-destructive' : 'text-warning'
          )} />
        </div>
        
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className={cn(
              'text-sm font-bold',
              trap.severity === 'critical' ? 'text-destructive' : 'text-warning'
            )}>
              ⚠️ {config.label}
            </span>
            {trap.severity === 'critical' && (
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-destructive text-destructive-foreground">
                CRÍTICO
              </span>
            )}
          </div>
          
          <p className="text-xs text-muted-foreground mb-2">
            {config.description}
          </p>
          
          <p className="text-sm font-medium">
            {trap.explanation}
          </p>
          
          {trap.movementPercent !== undefined && (
            <div className="mt-2 flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Movimiento:</span>
              <span className={cn(
                'text-xs font-mono font-bold',
                trap.movementPercent > 0 ? 'text-success' : 'text-destructive'
              )}>
                {trap.movementPercent > 0 ? '+' : ''}{trap.movementPercent.toFixed(1)}%
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="px-4 py-2 bg-muted/20 border-t border-border/50">
        <p className="text-[10px] text-center text-muted-foreground">
          Esta señal fuerza decisión → NO TOCAR
        </p>
      </div>
    </div>
  );
}
