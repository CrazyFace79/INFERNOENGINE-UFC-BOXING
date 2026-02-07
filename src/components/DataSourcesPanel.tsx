import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, AlertTriangle, RefreshCw, Database, KeyRound, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

interface DataSourceStatus {
  name: string;
  key: string;
  description: string;
  status: 'CONNECTED' | 'ERROR' | 'MISSING';
  lastSync?: string;
}

const API_INFO: Record<string, { secretName: string; getUrl: string; placeholder: string }> = {
  'The Odds API': {
    secretName: 'THE_ODDS_API_KEY',
    getUrl: 'https://the-odds-api.com/#get-access',
    placeholder: 'Pega tu API key de The Odds API',
  },
  'RapidAPI MMA Stats': {
    secretName: 'RAPIDAPI_KEY',
    getUrl: 'https://rapidapi.com/developer/apps',
    placeholder: 'Pega tu API key de RapidAPI',
  },
  'API-Sports MMA': {
    secretName: 'API_SPORTS_KEY',
    getUrl: 'https://dashboard.api-football.com/profile/subscription',
    placeholder: 'Pega tu API key de API-Sports',
  },
  'RapidAPI Odds': {
    secretName: 'RAPIDAPI_KEY',
    getUrl: 'https://rapidapi.com/developer/apps',
    placeholder: 'Pega tu API key de RapidAPI',
  },
};

export function DataSourcesPanel() {
  const [sources, setSources] = useState<DataSourceStatus[]>([]);
  const [checking, setChecking] = useState(false);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [keyValue, setKeyValue] = useState('');
  const [savingKey, setSavingKey] = useState(false);

  const checkSources = async () => {
    setChecking(true);
    try {
      const { data, error } = await supabase.functions.invoke('test-apis');
      
      if (error || !data) {
        setSources([
        { name: 'The Odds API', key: 'THE_ODDS_API_KEY', description: 'Cuotas UFC', status: 'ERROR' },
        { name: 'RapidAPI MMA Stats', key: 'RAPIDAPI_KEY', description: 'Estadísticas MMA vía RapidAPI', status: 'ERROR' },
        { name: 'API-Sports MMA', key: 'API_SPORTS_KEY', description: 'Enriquecimiento primario', status: 'ERROR' },
        { name: 'RapidAPI Odds', key: 'RAPIDAPI_KEY', description: 'Cuotas adicionales vía RapidAPI', status: 'ERROR' },
        ]);
        return;
      }

      const results: DataSourceStatus[] = [];
      const r = data.results || {};

      // test-apis returns: { theOddsApi, rapidApiMma, apiSports }
      const oddsResult = r.theOddsApi;
      results.push({
        name: 'The Odds API',
        key: 'THE_ODDS_API_KEY',
        description: 'Cuotas UFC, líneas de apertura, alineación de mercado, CLV tracking',
        status: oddsResult?.success ? 'CONNECTED' : (oddsResult ? 'ERROR' : 'MISSING'),
      });

      const mmaResult = r.rapidApiMma;
      results.push({
        name: 'RapidAPI MMA Stats',
        key: 'RAPIDAPI_KEY',
        description: 'Estadísticas de luchadores vía RapidAPI (Tapology)',
        status: mmaResult?.success ? 'CONNECTED' : (mmaResult ? 'ERROR' : 'MISSING'),
      });

      const apiSportsResult = r.apiSports;
      results.push({
        name: 'API-Sports MMA',
        key: 'API_SPORTS_KEY',
        description: 'Fuente primaria de enriquecimiento de luchadores (100 req/día)',
        status: apiSportsResult?.success ? 'CONNECTED' : (apiSportsResult ? 'ERROR' : 'MISSING'),
      });

      const rapidApiOddsResult = r.rapidApiOdds;
      results.push({
        name: 'RapidAPI Odds',
        key: 'RAPIDAPI_KEY',
        description: 'Fuente adicional de cuotas vía RapidAPI (odds-api1)',
        status: rapidApiOddsResult?.success ? 'CONNECTED' : (rapidApiOddsResult ? 'ERROR' : 'MISSING'),
      });

      setSources(results);
    } catch {
      setSources([
        { name: 'The Odds API', key: 'THE_ODDS_API_KEY', description: 'Cuotas UFC', status: 'ERROR' },
        { name: 'RapidAPI MMA Stats', key: 'RAPIDAPI_KEY', description: 'Estadísticas MMA', status: 'ERROR' },
        { name: 'API-Sports MMA', key: 'API_SPORTS_KEY', description: 'Enriquecimiento primario', status: 'ERROR' },
        { name: 'RapidAPI Odds', key: 'RAPIDAPI_KEY', description: 'Cuotas adicionales vía RapidAPI', status: 'ERROR' },
      ]);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => { checkSources(); }, []);

  const handleUpdateKey = async (sourceName: string) => {
    const info = API_INFO[sourceName];
    if (!info || !keyValue.trim()) {
      toast.error('Introduce una API key válida');
      return;
    }

    setSavingKey(true);
    try {
      const { data, error } = await supabase.functions.invoke('update-api-key', {
        body: { secretName: info.secretName, value: keyValue.trim() },
      });

      if (error) throw error;

      if (data?.valid) {
        toast.success(`✅ ${sourceName}: API key válida y verificada. Actualiza el secreto en Lovable Cloud > Secrets.`);
      } else {
        toast.error(data?.error || 'API key inválida');
        return;
      }

      setEditingKey(null);
      setKeyValue('');
      setTimeout(checkSources, 2000);
    } catch (err) {
      console.error('Error validating API key:', err);
      toast.error('Error al validar la API key.');
    } finally {
      setSavingKey(false);
    }
  };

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

        {sources.map((source) => {
          const info = API_INFO[source.name];
          const isEditing = editingKey === source.name;

          return (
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
                <div className="flex items-center gap-2">
                  <span className={cn(
                    'text-xs font-mono tracking-wider',
                    source.status === 'CONNECTED' ? 'text-success' :
                    source.status === 'ERROR' ? 'text-warning' :
                    'text-destructive'
                  )}>
                    {getStatusLabel(source.status)}
                  </span>
                  {info && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs"
                      onClick={() => {
                        if (isEditing) {
                          setEditingKey(null);
                          setKeyValue('');
                        } else {
                          setEditingKey(source.name);
                          setKeyValue('');
                        }
                      }}
                    >
                      <KeyRound className="w-3.5 h-3.5 mr-1" />
                      {isEditing ? 'Cancelar' : 'Actualizar Key'}
                    </Button>
                  )}
                </div>
              </div>

              <p className="text-xs text-muted-foreground ml-8">{source.description}</p>
              {source.lastSync && (
                <p className="text-[10px] text-muted-foreground ml-8 mt-1">
                  Última sincronización: {new Date(source.lastSync).toLocaleString('es-ES')}
                </p>
              )}

              {/* Edit Key Form */}
              {isEditing && info && (
                <div className="mt-3 ml-8 p-3 rounded-lg bg-background border border-border space-y-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Introduce tu nueva API key para <strong>{source.name}</strong></span>
                  </div>
                  <Input
                    type="password"
                    placeholder={info.placeholder}
                    value={keyValue}
                    onChange={(e) => setKeyValue(e.target.value)}
                    className="font-mono text-sm"
                  />
                  <div className="flex items-center justify-between">
                    <a
                      href={info.getUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs text-primary hover:underline"
                    >
                      <ExternalLink className="w-3 h-3" />
                      Obtener API key
                    </a>
                    <Button
                      size="sm"
                      disabled={!keyValue.trim() || savingKey}
                      onClick={() => handleUpdateKey(source.name)}
                    >
                      {savingKey ? <RefreshCw className="w-3.5 h-3.5 mr-1 animate-spin" /> : null}
                      Guardar Key
                    </Button>
                  </div>
                  <p className="text-[10px] text-muted-foreground">
                    La key se almacena como secreto cifrado. Nunca se expone en el código.
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="px-4 py-2 bg-muted/10 border-t border-border">
        <p className="text-[10px] text-muted-foreground text-center">
          Las claves se almacenan como secretos cifrados · Nunca se exponen en el código
        </p>
      </div>
    </div>
  );
}
