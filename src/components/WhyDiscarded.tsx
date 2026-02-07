import React from 'react';
import { XCircle, AlertTriangle, TrendingDown, BarChart2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WhyDiscardedProps {
  reasons: string[];
  fighterName: string;
  className?: string;
}

const reasonIcons: Record<string, typeof XCircle> = {
  edge: TrendingDown,
  data: BarChart2,
  market: AlertTriangle,
  default: XCircle,
};

function getReasonIcon(reason: string) {
  if (reason.toLowerCase().includes('edge')) return reasonIcons.edge;
  if (reason.toLowerCase().includes('dato')) return reasonIcons.data;
  if (reason.toLowerCase().includes('mercado')) return reasonIcons.market;
  return reasonIcons.default;
}

const WhyDiscarded = React.forwardRef<HTMLDivElement, WhyDiscardedProps>(
  ({ reasons, fighterName, className }, ref) => {
    if (reasons.length === 0) return null;

    return (
      <div
        ref={ref}
        className={cn(
          'rounded-lg border border-border bg-muted/10 overflow-hidden',
          className
        )}
      >
        <div className="px-4 py-2 bg-muted/20 border-b border-border">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Por qué SIN EDGE: <span className="text-foreground">{fighterName}</span>
          </p>
        </div>
        
        <div className="px-4 py-3">
          <ul className="space-y-2">
            {reasons.slice(0, 3).map((reason, i) => {
              const Icon = getReasonIcon(reason);
              return (
                <li key={i} className="flex items-start gap-2">
                  <Icon className="w-4 h-4 text-destructive mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">{reason}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="px-4 py-2 bg-muted/10 border-t border-border">
          <p className="text-[10px] text-center text-muted-foreground italic">
            Sin edge suficiente — esperando confirmación de mercado
          </p>
        </div>
      </div>
    );
  }
);
WhyDiscarded.displayName = 'WhyDiscarded';

export { WhyDiscarded };
