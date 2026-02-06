import { AlertTriangle, Shield, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { UserRiskState, RiskWarning } from '@/engines/userRiskEngine';

interface UserRiskMeterProps {
  riskState: UserRiskState;
  warning?: RiskWarning | null;
  className?: string;
}

export function UserRiskMeter({ 
  riskState, 
  warning,
  className 
}: UserRiskMeterProps) {
  const getRiskColor = (score: number) => {
    if (score >= 80) return 'text-destructive';
    if (score >= 60) return 'text-warning';
    if (score >= 40) return 'text-yellow-500';
    return 'text-success';
  };

  const getRiskBgColor = (score: number) => {
    if (score >= 80) return 'bg-destructive';
    if (score >= 60) return 'bg-warning';
    if (score >= 40) return 'bg-yellow-500';
    return 'bg-success';
  };

  return (
    <div className={cn(
      'rounded-lg border border-border overflow-hidden bg-card',
      warning?.type === 'critical' && 'border-destructive',
      className
    )}>
      <div className="px-4 py-3">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Riesgo Acumulado
            </span>
          </div>
          <span className={cn(
            'font-mono text-lg font-bold',
            getRiskColor(riskState.riskScore)
          )}>
            {riskState.riskScore}%
          </span>
        </div>

        {/* Progress Bar */}
        <div className="h-2 bg-muted rounded-full overflow-hidden mb-3">
          <div
            className={cn(
              'h-full rounded-full transition-all',
              getRiskBgColor(riskState.riskScore)
            )}
            style={{ width: `${Math.min(100, riskState.riskScore)}%` }}
          />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="p-2 rounded bg-muted/20">
            <p className="text-[10px] text-muted-foreground">Stake Hoy</p>
            <p className="font-mono font-bold">{riskState.totalStake.toFixed(1)}u</p>
          </div>
          <div className="p-2 rounded bg-muted/20">
            <p className="text-[10px] text-muted-foreground">Apuestas</p>
            <p className="font-mono font-bold">{riskState.betsCount}</p>
          </div>
          <div className="p-2 rounded bg-muted/20">
            <p className="text-[10px] text-muted-foreground">Exposición</p>
            <p className="font-mono font-bold">{riskState.exposureAmount.toFixed(1)}u</p>
          </div>
        </div>

        {/* Sport Exposure */}
        {Object.keys(riskState.sportExposure).length > 0 && (
          <div className="mt-3 pt-3 border-t border-border">
            <p className="text-[10px] text-muted-foreground mb-2">Exposición por Deporte</p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(riskState.sportExposure).map(([sport, exposure]) => (
                <div
                  key={sport}
                  className="px-2 py-1 rounded bg-muted/30 text-xs"
                >
                  <span className="text-muted-foreground">{sport}:</span>
                  <span className="ml-1 font-mono font-bold">{exposure.toFixed(1)}u</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Warning Banner */}
      {warning && (
        <div className={cn(
          'px-4 py-2 flex items-center gap-2',
          warning.type === 'critical' && 'bg-destructive/20',
          warning.type === 'warning' && 'bg-warning/20',
          warning.type === 'info' && 'bg-muted/30'
        )}>
          {warning.type === 'critical' ? (
            <AlertTriangle className="w-4 h-4 text-destructive" />
          ) : warning.type === 'warning' ? (
            <AlertTriangle className="w-4 h-4 text-warning" />
          ) : (
            <Shield className="w-4 h-4 text-muted-foreground" />
          )}
          <span className={cn(
            'text-xs',
            warning.type === 'critical' && 'text-destructive font-medium',
            warning.type === 'warning' && 'text-warning',
            warning.type === 'info' && 'text-muted-foreground'
          )}>
            {warning.message}
          </span>
        </div>
      )}
    </div>
  );
}
