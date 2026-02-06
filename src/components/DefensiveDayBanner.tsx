import { Shield, AlertTriangle, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DEFENSIVE_DAY_MESSAGES } from '@/engines/defensiveDayEngine';

interface DefensiveDayBannerProps {
  reason: string;
  severity?: 'normal' | 'elevated' | 'critical';
  className?: string;
}

export function DefensiveDayBanner({
  reason,
  severity = 'normal',
  className,
}: DefensiveDayBannerProps) {
  const severityConfig = {
    normal: {
      bgClass: 'bg-warning/10 border-warning/30',
      iconClass: 'text-warning',
    },
    elevated: {
      bgClass: 'bg-orange-500/10 border-orange-500/30',
      iconClass: 'text-orange-500',
    },
    critical: {
      bgClass: 'bg-destructive/10 border-destructive/30',
      iconClass: 'text-destructive',
    },
  };

  const config = severityConfig[severity];

  return (
    <div className={cn(
      'rounded-lg border-2 overflow-hidden',
      config.bgClass,
      className
    )}>
      {/* Main Banner */}
      <div className="p-6">
        <div className="flex items-center justify-center gap-4 mb-4">
          <Shield className={cn('w-12 h-12', config.iconClass)} />
          <div className="text-center">
            <h2 className="font-display text-3xl tracking-wider">
              {DEFENSIVE_DAY_MESSAGES.banner}
            </h2>
            <p className="text-muted-foreground mt-1">
              {DEFENSIVE_DAY_MESSAGES.subtitle}
            </p>
          </div>
          <Shield className={cn('w-12 h-12', config.iconClass)} />
        </div>

        {/* Reason */}
        <div className="flex items-center justify-center gap-2 mb-4">
          <AlertTriangle className="w-4 h-4 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">{reason}</p>
        </div>

        {/* Details */}
        <div className="flex flex-wrap justify-center gap-4">
          {DEFENSIVE_DAY_MESSAGES.details.map((detail, i) => (
            <div
              key={i}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted/30"
            >
              <Lock className="w-3 h-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">{detail}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Authority Footer */}
      <div className="px-4 py-2 bg-muted/20 border-t border-border/50">
        <p className="text-center text-xs text-muted-foreground font-medium">
          El mercado no ofrece ventaja estadística hoy
        </p>
      </div>
    </div>
  );
}
