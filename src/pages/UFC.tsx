import { useEffect, useMemo, useState } from 'react';
import { Swords, DollarSign, Flame, RefreshCw, Database, Shield, Eye } from 'lucide-react';
import { FightCard } from '@/components/FightCard';
import { DefensiveDayBanner } from '@/components/DefensiveDayBanner';
import { UserRiskMeter } from '@/components/UserRiskMeter';
import { FightsControls, type FightFiltersState } from '@/components/FightsControls';
import { CombinationsPanel } from '@/components/CombinationsPanel';
import { useFightsData, useSyncData } from '@/hooks/useFightsData';
import { useDefensiveDay, useUserRisk, useTrackRecord, calculateFightDecision } from '@/hooks/useDecisionSystem';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { generateOptimalCombinations, type CombinationPick } from '@/engines/combinationEngine';
import { toast } from 'sonner';

export function UFCPage() {
  const { data: fights, isLoading, refetch } = useFightsData('ufc');
  const { fullSync } = useSyncData();
  const [syncing, setSyncing] = useState(false);
  
  const { data: defensiveDay } = useDefensiveDay();
  const { riskState, warning: riskWarning, isBlocked: riskBlocked } = useUserRisk();
  const { data: trackRecord } = useTrackRecord();

  const handleSync = async () => {
    setSyncing(true);
    const timeoutId = setTimeout(() => {
      toast.warning('La sincronización está tardando más de lo esperado...');
    }, 30000);
    
    try {
      const syncPromise = (async () => {
        await fullSync();
        const { supabase } = await import('@/integrations/supabase/client');
        await supabase.functions.invoke('generate-system-decisions');
        await refetch();
      })();
      
      await Promise.race([
        syncPromise,
        new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout: >90s')), 90000))
      ]);
      
      clearTimeout(timeoutId);
      toast.success('Sincronización completada');
    } catch (e) {
      clearTimeout(timeoutId);
      console.error('Sync error:', e);
      toast.error('Error en la sincronización. Revisa consola.');
    } finally {
      setSyncing(false);
    }
  };

  const fightsWithDecisions = useMemo(() => {
    return (fights || []).map(fight => {
      const decision = calculateFightDecision(fight.combat_read, fight.market_evaluation);
      return { ...fight, systemDecision: decision };
    });
  }, [fights]);

  const apostarPicks = useMemo(() => {
    return fightsWithDecisions.filter(f => f.systemDecision.decision === 'APOSTAR');
  }, [fightsWithDecisions]);

  const observarPicks = useMemo(() => {
    return fightsWithDecisions.filter(f => f.systemDecision.decision === 'OBSERVAR');
  }, [fightsWithDecisions]);

  const killShots = apostarPicks.filter(f => f.market_evaluation?.pick_type === 'KILL_SHOT');
  const valuePlays = apostarPicks.filter(f => f.market_evaluation?.pick_type === 'VALUE_PLAY');

  const combinationsData = useMemo(() => {
    const qualifyingPicks: CombinationPick[] = fightsWithDecisions
      .filter(f => f.systemDecision.decision === 'APOSTAR' && f.combat_read && f.market_evaluation)
      .map(f => ({
        fightId: f.id,
        fighterName: f.combat_read!.predicted_winner_name,
        odds: f.market_evaluation!.best_odds || 0,
        cieScore: f.combat_read!.combat_score || 0,
        edge: f.market_evaluation!.edge || 0,
        ev: f.market_evaluation!.ev || 0,
        confidence: (f.combat_read!.confidence || 0) / 100,
        dataConfidence: (f.combat_read!.data_confidence as 'HIGH' | 'MEDIUM' | 'LOW') || 'LOW',
        pickType: (f.market_evaluation!.pick_type as 'KILL_SHOT' | 'VALUE_PLAY') || 'VALUE_PLAY',
        weightClass: f.weight_class || undefined,
        eventName: f.event?.name || undefined,
      }));
    return generateOptimalCombinations(qualifyingPicks);
  }, [fightsWithDecisions]);

  const isDefensiveDay = (() => {
    if (!defensiveDay) return apostarPicks.length === 0;
    if ('is_defensive' in defensiveDay) return defensiveDay.is_defensive;
    return apostarPicks.length === 0;
  })();

  const [filters, setFilters] = useState<FightFiltersState>({
    weightClass: 'ALL', pick: 'ALL', from: '', to: '',
  });
  const [activeFightId, setActiveFightId] = useState<string | null>(null);

  const weightOptions = useMemo(() => {
    const set = new Set<string>();
    (fights || []).forEach(f => { if (f.weight_class) set.add(f.weight_class); });
    return Array.from(set).sort();
  }, [fights]);

  const filteredFights = useMemo(() => {
    const fromTs = filters.from ? new Date(filters.from).getTime() : null;
    const toTs = filters.to ? new Date(filters.to).getTime() + 86399999 : null;

    return fightsWithDecisions.filter(f => {
      if (filters.weightClass !== 'ALL' && (f.weight_class || '') !== filters.weightClass) return false;
      const eventDate = f.event?.event_date ? new Date(f.event.event_date).getTime() : null;
      if (fromTs !== null && eventDate !== null && eventDate < fromTs) return false;
      if (toTs !== null && eventDate !== null && eventDate > toTs) return false;
      if (filters.pick === 'KILL_SHOT' && f.market_evaluation?.pick_type !== 'KILL_SHOT') return false;
      if (filters.pick === 'VALUE_PLAY' && f.market_evaluation?.pick_type !== 'VALUE_PLAY') return false;
      if (filters.pick === 'BETTABLE' && f.systemDecision.decision !== 'APOSTAR') return false;
      if (filters.pick === 'NO_MARKET' && f.market_evaluation?.block_reason !== 'NO_MARKET') return false;
      return true;
    });
  }, [fightsWithDecisions, filters]);

  useEffect(() => {
    if (!filteredFights.length) { setActiveFightId(null); return; }
    if (!activeFightId || !filteredFights.some(f => f.id === activeFightId)) {
      setActiveFightId(filteredFights[0].id);
    }
  }, [filteredFights, activeFightId]);

  const activeIndex = useMemo(() => {
    if (!activeFightId) return 0;
    const idx = filteredFights.findIndex(f => f.id === activeFightId);
    return idx >= 0 ? idx : 0;
  }, [filteredFights, activeFightId]);

  const scrollToFight = (id: string) => {
    document.getElementById(`fight-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const goPrev = () => {
    if (activeIndex <= 0) return;
    const id = filteredFights[activeIndex - 1].id;
    setActiveFightId(id); scrollToFight(id);
  };
  const goNext = () => {
    if (activeIndex >= filteredFights.length - 1) return;
    const id = filteredFights[activeIndex + 1].id;
    setActiveFightId(id); scrollToFight(id);
  };

  return (
    <div className="min-h-screen pb-12">
      {isDefensiveDay && (
        <DefensiveDayBanner 
          reason={defensiveDay?.reason || 'No hay picks con edge válido para hoy'}
          severity={riskBlocked ? 'critical' : 'normal'}
        />
      )}

      <div className="relative border-b border-border bg-gradient-to-b from-muted/50 to-background">
        <div className="container py-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-primary/10">
                <Swords className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h1 className="font-display text-4xl tracking-wider">
                  UFC<span className="text-primary"> ENGINE</span>
                </h1>
                <p className="text-sm text-muted-foreground mt-0.5">Market Intelligence · Datos Reales</p>
              </div>
            </div>
            <Button onClick={handleSync} disabled={syncing} variant="outline" className="gap-2">
              <RefreshCw className={cn("w-4 h-4", syncing && "animate-spin")} />
              {syncing ? 'Sincronizando...' : 'Sync APIs'}
            </Button>
          </div>

          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">{fights?.length || 0} Combates</span>
            </div>
            {apostarPicks.length > 0 && !isDefensiveDay && (
              <>
                {valuePlays.length > 0 && (
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-success" />
                    <span className="text-success">{valuePlays.length} Value Play</span>
                  </div>
                )}
                {killShots.length > 0 && (
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-primary" />
                    <span className="text-primary">{killShots.length} Kill Shot</span>
                  </div>
                )}
              </>
            )}
            {observarPicks.length > 0 && (
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-warning" />
                <span className="text-warning">{observarPicks.length} Observar</span>
              </div>
            )}
            {isDefensiveDay && (
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-warning" />
                <span className="text-warning">Día Defensivo</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="container mt-6">
        {!isDefensiveDay && combinationsData.qualifyingPicks >= 2 && (
          <CombinationsPanel data={combinationsData} className="mb-6" />
        )}

        {/* Track Record — real data only */}
        {trackRecord && trackRecord.total_picks > 0 ? (
          <div className="rounded-lg border border-border bg-card p-4 mb-6">
            <p className="text-xs text-muted-foreground uppercase mb-2">Track Record</p>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="text-xs text-muted-foreground">Picks</p>
                <p className="font-mono font-bold">{trackRecord.total_picks}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">ROI</p>
                <p className={cn('font-mono font-bold', (trackRecord.roi || 0) >= 0 ? 'text-success' : 'text-destructive')}>
                  {(trackRecord.roi || 0).toFixed(1)}%
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Skip Rate</p>
                <p className="font-mono font-bold">{(trackRecord.skip_rate || 0).toFixed(1)}%</p>
              </div>
            </div>
          </div>
        ) : null}

        {isLoading ? (
          <div className="text-center py-12">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">Cargando datos reales...</p>
          </div>
        ) : !fights?.length ? (
          <div className="text-center py-12 border border-dashed rounded-lg">
            <Database className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">Sin datos</h3>
            <p className="text-muted-foreground mb-4">Pulsa "Sync APIs" para cargar eventos reales</p>
            <Button onClick={handleSync} disabled={syncing}>
              <RefreshCw className={cn("w-4 h-4 mr-2", syncing && "animate-spin")} />
              Sincronizar ahora
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <FightsControls
              filters={filters}
              onFiltersChange={setFilters}
              weightOptions={weightOptions}
              totalCount={fights?.length || 0}
              filteredCount={filteredFights.length}
              navIndex={activeIndex}
              navTotal={filteredFights.length}
              onPrev={goPrev}
              onNext={goNext}
            />
            <div className="space-y-6">
              {filteredFights.map((fight) => (
                <FightCard
                  key={fight.id}
                  fight={fight}
                  decision={fight.systemDecision}
                  isActive={fight.id === activeFightId}
                  isDefensiveDay={isDefensiveDay}
                  riskBlocked={riskBlocked}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
