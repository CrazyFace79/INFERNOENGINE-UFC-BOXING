import { useState } from 'react';
import { Crown, Eye, EyeOff, Lock, Unlock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface OwnerModeToggleProps {
  isOwner: boolean;
  ownerModeActive: boolean;
  onToggle: (active: boolean) => void;
  className?: string;
}

export function OwnerModeToggle({
  isOwner,
  ownerModeActive,
  onToggle,
  className,
}: OwnerModeToggleProps) {
  const [showConfirm, setShowConfirm] = useState(false);

  if (!isOwner) return null;

  const handleToggle = () => {
    if (!ownerModeActive) {
      setShowConfirm(true);
    } else {
      onToggle(false);
    }
  };

  const confirmActivate = () => {
    onToggle(true);
    setShowConfirm(false);
  };

  return (
    <div className={cn('relative', className)}>
      <Button
        variant={ownerModeActive ? 'default' : 'outline'}
        size="sm"
        onClick={handleToggle}
        className={cn(
          'gap-2',
          ownerModeActive && 'bg-amber-600 hover:bg-amber-700'
        )}
      >
        <Crown className="w-4 h-4" />
        <span className="hidden md:inline">OWNER MODE</span>
        {ownerModeActive ? (
          <Unlock className="w-3 h-3" />
        ) : (
          <Lock className="w-3 h-3" />
        )}
      </Button>

      {/* Confirmation Dialog */}
      {showConfirm && (
        <div className="absolute top-full right-0 mt-2 p-4 rounded-lg border border-amber-500/50 bg-card shadow-lg z-50 w-72">
          <div className="flex items-start gap-3 mb-4">
            <Crown className="w-6 h-6 text-amber-500 flex-shrink-0" />
            <div>
              <p className="font-semibold text-sm">Activar OWNER MODE</p>
              <p className="text-xs text-muted-foreground mt-1">
                En este modo verás señales descartadas y datos sin filtrar.
                Los resultados NO afectarán métricas públicas.
              </p>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowConfirm(false)}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              size="sm"
              onClick={confirmActivate}
              className="flex-1 bg-amber-600 hover:bg-amber-700"
            >
              Activar
            </Button>
          </div>
        </div>
      )}

      {/* Owner Mode Indicator */}
      {ownerModeActive && (
        <div className="absolute -bottom-8 right-0 px-2 py-1 rounded bg-amber-600/20 border border-amber-600/30">
          <div className="flex items-center gap-1.5">
            <Eye className="w-3 h-3 text-amber-500" />
            <span className="text-[10px] text-amber-500 font-medium">
              Vista sin filtros
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
