import { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle, Zap, RefreshCw, TrendingDown, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

// Links to recharge each API
const API_RECHARGE_LINKS: Record<string, { url: string; label: string }> = {
  'The Odds API': { 
    url: 'https://the-odds-api.com/account/', 
    label: 'Recargar en The Odds API' 
  },
  'RapidAPI MMA Stats': { 
    url: 'https://rapidapi.com/developer/billing/subscriptions-and-usage', 
    label: 'Ver plan en RapidAPI' 
  },
  'Balldontlie MMA': { 
    url: 'https://docs.balldontlie.io/#pricing', 
    label: 'Ver planes Balldontlie' 
  },
  'API-Sports MMA': { 
    url: 'https://dashboard.api-football.com/profile/subscription', 
    label: 'Ver plan API-Sports' 
  },
};

interface ApiStatus {
  name: string;
  used: number;
  limit: number;
  remaining: number;
  percentUsed: number;
  resetDate?: string;
  status: 'ok' | 'warning' | 'critical' | 'unknown';
}

interface ApiCreditsMonitorProps {
  className?: string;
}

const WARNING_THRESHOLD = 70; // Warn at 70% usage
const CRITICAL_THRESHOLD = 90; // Critical at 90% usage

export function ApiCreditsMonitor({ className }: ApiCreditsMonitorProps) {
  const [apis, setApis] = useState<ApiStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  const checkApiCredits = async () => {
    setLoading(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('check-api-credits');
      
      if (error) {
        console.error('Error checking API credits:', error);
        toast.error('Error al verificar créditos API');
        return;
      }

      if (data?.apis) {
        setApis(data.apis);
        setLastChecked(new Date());
        
        // Check for critical APIs and show toast
        const criticalApis = data.apis.filter((api: ApiStatus) => api.status === 'critical');
        const warningApis = data.apis.filter((api: ApiStatus) => api.status === 'warning');
        
        if (criticalApis.length > 0) {
          toast.error(`⚠️ CRÍTICO: ${criticalApis.map((a: ApiStatus) => a.name).join(', ')} casi sin créditos!`);
        } else if (warningApis.length > 0) {
          toast.warning(`Atención: ${warningApis.map((a: ApiStatus) => a.name).join(', ')} con créditos bajos`);
        }
      }
    } catch (err) {
      console.error('Failed to check API credits:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkApiCredits();
    // Check every 30 minutes
    const interval = setInterval(checkApiCredits, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: ApiStatus['status']) => {
    switch (status) {
      case 'ok': return 'text-success';
      case 'warning': return 'text-warning';
      case 'critical': return 'text-destructive';
      default: return 'text-muted-foreground';
    }
  };

  const getStatusBg = (status: ApiStatus['status']) => {
    switch (status) {
      case 'ok': return 'bg-success';
      case 'warning': return 'bg-warning';
      case 'critical': return 'bg-destructive';
      default: return 'bg-muted-foreground';
    }
  };

  const getStatusIcon = (status: ApiStatus['status']) => {
    switch (status) {
      case 'ok': return CheckCircle;
      case 'warning': return AlertTriangle;
      case 'critical': return TrendingDown;
      default: return Zap;
    }
  };

  const hasCritical = apis.some(api => api.status === 'critical');
  const hasWarning = apis.some(api => api.status === 'warning');

  return (
    <div className={cn(
      'rounded-xl border overflow-hidden',
      hasCritical ? 'border-destructive bg-destructive/5' : 
      hasWarning ? 'border-warning bg-warning/5' : 
      'border-border bg-card',
      className
    )}>
      {/* Header */}
      <div className="px-4 py-3 bg-muted/20 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={cn(
            'p-2 rounded-lg',
            hasCritical ? 'bg-destructive/20' : 
            hasWarning ? 'bg-warning/20' : 
            'bg-primary/20'
          )}>
            <Zap className={cn(
              'w-5 h-5',
              hasCritical ? 'text-destructive' : 
              hasWarning ? 'text-warning' : 
              'text-primary'
            )} />
          </div>
          <div>
            <h3 className="font-display text-lg">CRÉDITOS API</h3>
            {lastChecked && (
              <p className="text-xs text-muted-foreground">
                Última verificación: {lastChecked.toLocaleTimeString()}
              </p>
            )}
          </div>
        </div>
        
        <Button 
          variant="outline" 
          size="sm" 
          onClick={checkApiCredits}
          disabled={loading}
        >
          <RefreshCw className={cn('w-4 h-4 mr-2', loading && 'animate-spin')} />
          Verificar
        </Button>
      </div>

      {/* Critical Alert Banner */}
      {hasCritical && (
        <div className="px-4 py-3 bg-destructive/20 border-b border-destructive/30 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-destructive" />
          <div>
            <p className="text-sm font-semibold text-destructive">¡CRÉDITOS CRÍTICOS!</p>
            <p className="text-xs text-muted-foreground">
              Algunas APIs están casi agotadas. Renueva tus créditos para evitar interrupciones.
            </p>
          </div>
        </div>
      )}

      {/* API List */}
      <div className="p-4 space-y-4">
        {loading && apis.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <RefreshCw className="w-8 h-8 mx-auto mb-2 animate-spin" />
            <p className="text-sm">Verificando créditos...</p>
          </div>
        ) : apis.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Zap className="w-8 h-8 mx-auto mb-2" />
            <p className="text-sm">No se pudieron obtener datos de las APIs</p>
          </div>
        ) : (
          apis.map((api) => {
            const Icon = getStatusIcon(api.status);
            return (
              <div 
                key={api.name} 
                className={cn(
                  'rounded-lg border p-4',
                  api.status === 'critical' ? 'border-destructive/50 bg-destructive/10' :
                  api.status === 'warning' ? 'border-warning/50 bg-warning/10' :
                  'border-border bg-muted/10'
                )}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Icon className={cn('w-4 h-4', getStatusColor(api.status))} />
                    <span className="font-medium">{api.name}</span>
                  </div>
                  <span className={cn(
                    'text-sm font-mono font-bold',
                    getStatusColor(api.status)
                  )}>
                    {api.remaining.toLocaleString()} restantes
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="h-2 bg-muted rounded-full overflow-hidden mb-2">
                  <div 
                    className={cn('h-full rounded-full transition-all', getStatusBg(api.status))}
                    style={{ width: `${api.percentUsed}%` }}
                  />
                </div>

                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Usado: {api.used.toLocaleString()} / {api.limit.toLocaleString()}</span>
                  <span>{api.percentUsed.toFixed(1)}% usado</span>
                </div>

                {api.resetDate && (
                  <p className="text-xs text-muted-foreground mt-2">
                    Reset: {api.resetDate}
                  </p>
                )}

                {/* Recharge Link - Show when warning or critical */}
                {(api.status === 'warning' || api.status === 'critical') && API_RECHARGE_LINKS[api.name] && (
                  <a
                    href={API_RECHARGE_LINKS[api.name].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      'mt-3 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                      api.status === 'critical' 
                        ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90' 
                        : 'bg-warning text-warning-foreground hover:bg-warning/90'
                    )}
                  >
                    <ExternalLink className="w-4 h-4" />
                    {API_RECHARGE_LINKS[api.name].label}
                  </a>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2 bg-muted/10 border-t border-border">
        <p className="text-[10px] text-muted-foreground text-center">
          Los umbrales de alerta son: Advertencia ≥{WARNING_THRESHOLD}% · Crítico ≥{CRITICAL_THRESHOLD}%
        </p>
      </div>
    </div>
  );
}
