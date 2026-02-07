import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, AlertTriangle, RefreshCw, Database } from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';

interface DataSourceStatus {
  name: string;
  key: string;
  description: string;
  status: 'CONNECTED' | 'ERROR' | 'MISSING';
  lastSync?: string;
}

export function DataSourcesPanel() {
  const [sources, setSources] = useState<DataSourceStatus[]>([]);
  const [checking, setChecking] = useState(false);

  const checkSources = async () => {
    setChecking(true);
    try {
      const { data, error } = await supabase.functions.invoke('test-apis');
      
      if (error || !data) {
        setSources([
          { name: 'The Odds API', key: 'THE_ODDS_API_KEY', description: 'Cuotas UFC, líneas de apertura, alineación de mercado', status: 'ERROR' },
          { name: 'RapidAPI MMA', key: 'RAPIDAPI_KEY', description: 'Estadísticas de luchadores, historial, eventos', status: 'ERROR' },
        ]);
        return;
      }

      const results: DataSourceStatus[] = [];

      // The Odds API
      const oddsResult = data.results?.find((r: any) => r.name?.includes('Odds'));
      results.push({
        name: 'The Odds API',
        key: 'THE_ODDS_API_KEY',
        description: 'Cuotas UFC, líneas de apertura, alineación de mercado, CLV tracking',
        status: oddsResult?.success ? 'CONNECTED' : (oddsResult ? 'ERROR' : 'MISSING'),
        lastSync: oddsResult?.timestamp,
      });

      // RapidAPI MMA
      const mmaResult = data.results?.find((r: any) => r.name?.includes('MMA') || r.name?.includes('Rapid'));
      results.push({
        name: 'RapidAPI MMA Stats',
        key: 'RAPIDAPI_KEY',
        description: 'Estadísticas de luchadores, historial de peleas, datos de eventos',
        status: mmaResult?.success ? 'CONNECTED' : (mmaResult ? 'ERROR' : 'MISSING'),
        lastSync: mmaResult?.timestamp,
      });

      setSources(results);
    } catch {
      setSources([
        { name: 'The Odds API', key: 'THE_ODDS_API_KEY', description: 'Cuotas UFC', status: 'ERROR' },
        { name: 'RapidAPI MMA', key: 'RAPIDAPI_KEY', description: 'Estadísticas MMA', status: 'ERROR' },
      ]);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => { checkSources(); }, []);

  const allConnected = sources.length > 0 && sources.every(s => s.status === 'CONNECTED');
  const hasMissing = sources.some(s => s.status === 'MISSING');

  const getStatusIcon = (status: DataSourceStatus['status']) => {
    switch (status) {
      case 'CONNECTED': return <CheckCircle className="w-5 h-5 text-success" />;
      case 'ERROR': return <AlertTriangle className="w-5 h-5 text-warning" />;
      case 'MISSING': return <XCircle className="w-5 h-5 text-destructive" />;
    }
  };

  const getStatusLabel = (status: DataSourceStatus['status']) => {
    switch (status) {
      case 'CONNECTED': return 'CONNECTED';
      case 'ERROR': return 'ERROR';
      case 'MISSING': return 'MISSING';
    }
  };

  return (
    <div className="rounded-xl border border-border overflow-hidden bg-card">
      <div className="px-4 py-3 bg-muted/20 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Database className="w-5 h-5 text-primary" />
          <div>
            <h3 className="font-display text-lg">FUENTES DE DATOS</h3>
            <p className="text-xs text-muted-foreground">
              {allConnected ? 'Todas las fuentes conectadas' : 'Verificar conexiones'}
            </p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={checkSources} disabled={checking}>
          <RefreshCw className={cn('w-4 h-4 mr-2', checking && 'animate-spin')} />
          Verificar
        </Button>
      </div>

      {hasMissing && (
        <div className="px-4 py-3 bg-destructive/10 border-b border-destructive/30">
          <div className="flex items-center gap-2">
            <XCircle className="w-4 h-4 text-destructive" />
            <p className="text-sm text-destructive font-medium">
              Required market data not available. Generación de picks deshabilitada.
            </p>
          </div>
        </div>
      )}

      <div className="p-4 space-y-3">
        {sources.length === 0 && checking && (
          <div className="text-center py-6">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Verificando conexiones...</p>
          </div>
        )}

        {sources.map((source) => (
          <div
            key={source.key}
            className={cn(
              'rounded-lg border p-4',
              source.status === 'CONNECTED' ? 'border-success/30 bg-success/5' :
              source.status === 'ERROR' ? 'border-warning/30 bg-warning/5' :
              'border-destructive/30 bg-destructive/5'
            )}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                {getStatusIcon(source.status)}
                <span className="font-medium">{source.name}</span>
              </div>
              <span className={cn(
                'text-xs font-mono tracking-wider',
                source.status === 'CONNECTED' ? 'text-success' :
                source.status === 'ERROR' ? 'text-warning' :
                'text-destructive'
              )}>
                {getStatusLabel(source.status)}
              </span>
            </div>
            <p className="text-xs text-muted-foreground ml-8">{source.description}</p>
            {source.lastSync && (
              <p className="text-[10px] text-muted-foreground ml-8 mt-1">
                Última sincronización: {new Date(source.lastSync).toLocaleString('es-ES')}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="px-4 py-2 bg-muted/10 border-t border-border">
        <p className="text-[10px] text-muted-foreground text-center">
          Las claves se almacenan como secretos cifrados · Nunca se exponen en el código
        </p>
      </div>
    </div>
  );
}
