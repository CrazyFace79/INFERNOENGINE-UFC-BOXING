import { cn } from '@/lib/utils';
import { CIE_THRESHOLDS } from '@/types/combat';

interface CombatScoreBarProps {
  score: number;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function CombatScoreBar({ score, showLabel = true, size = 'md' }: CombatScoreBarProps) {
  const getScoreClass = () => {
    if (score >= CIE_THRESHOLDS.DOMINANT) return 'dominant';
    if (score >= CIE_THRESHOLDS.SOLID_FAVORITE) return 'solid';
    if (score >= CIE_THRESHOLDS.CLOSE_FIGHT) return 'close';
    return 'inferior';
  };

  const getScoreLabel = () => {
    if (score >= CIE_THRESHOLDS.DOMINANT) return 'DOMINANT';
    if (score >= CIE_THRESHOLDS.SOLID_FAVORITE) return 'SOLID';
    if (score >= CIE_THRESHOLDS.CLOSE_FIGHT) return 'CLOSE';
    return 'INFERIOR';
  };

  const heights = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-4',
  };

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between items-center mb-1.5">
          <span className="stat-label">Combat Score</span>
          <div className="flex items-center gap-2">
            <span className={cn(
              'text-xs font-bold uppercase tracking-wide',
              score >= CIE_THRESHOLDS.DOMINANT && 'text-primary',
              score >= CIE_THRESHOLDS.SOLID_FAVORITE && score < CIE_THRESHOLDS.DOMINANT && 'text-success',
              score >= CIE_THRESHOLDS.CLOSE_FIGHT && score < CIE_THRESHOLDS.SOLID_FAVORITE && 'text-warning',
              score < CIE_THRESHOLDS.CLOSE_FIGHT && 'text-destructive',
            )}>
              {getScoreLabel()}
            </span>
            <span className="stat-value text-lg">{score}</span>
          </div>
        </div>
      )}
      <div className={cn('score-bar', heights[size])}>
        <div
          className={cn('score-bar-fill', getScoreClass())}
          style={{ width: `${Math.min(100, score)}%` }}
        />
      </div>
    </div>
  );
}
