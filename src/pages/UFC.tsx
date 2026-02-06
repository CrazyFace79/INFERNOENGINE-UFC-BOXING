import { useEffect, useMemo, useState } from 'react';
import { Swords, DollarSign, Flame, RefreshCw, Database, Shield } from 'lucide-react';
import { FightCard } from '@/components/FightCard';
import { DefensiveDayBanner } from '@/components/DefensiveDayBanner';
import { TrackRecordPanel } from '@/components/TrackRecordPanel';
import { UserRiskMeter } from '@/components/UserRiskMeter';
import { OwnerModeToggle } from '@/components/OwnerModeToggle';
import { FightsControls, type FightFiltersState } from '@/components/FightsControls';
import { CombinationsPanel } from '@/components/CombinationsPanel';
import { useFightsData, useSyncData } from '@/hooks/useFightsData';
import { useDefensiveDay, useUserRisk, useTrackRecord, calculateFightDecision } from '@/hooks/useDecisionSystem';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { generateOptimalCombinations, type CombinationPick } from '@/engines/combinationEngine';
import { toast } from 'sonner';

interface UFCPageProps {
  adminMode: boolean;
}

export function UFCPage({ adminMode }: UFCPageProps) {
  const { data: fights, isLoading, refetch } = useFightsData('ufc');
  const { fullSync } = useSyncData();
  const [syncing, setSyncing] = useState(false);
  
  const { data: defensiveDay } = useDefensiveDay();
  const { riskState, warning: riskWarning, isBlocked: riskBlocked } = useUserRisk();
  // Owner mode disabled — no fake auth
  const isOwner = false;
  const ownerModeActive = false;
  const toggleOwnerMode = () => {};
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

  const marketPicks = useMemo(() => {
    return fightsWithDecisions.filter(f => f.systemDecision.decision === 'APOSTAR');
  }, [fightsWithDecisions]);

  const killShots = marketPicks.filter(f => f.market_evaluation?.pick_type === 'KILL_SHOT');
  const valuePlays = marketPicks.filter(f => f.market_evaluation?.pick_type === 'VALUE_PLAY');
  const hasMarketPicks = marketPicks.length > 0;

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
    if (!defensiveDay) return !hasMarketPicks;
    if ('is_defensive' in defensiveDay) return defensiveDay.is_defensive;
    return !hasMarketPicks;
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
      {isDefensiveDay && !ownerModeActive && (
        <DefensiveDayBanner 
          reason={defensiveDay?.reason || 'No hay picks con edge válido para hoy'}
          severity={riskBlocked ? 'critical' : 'normal'}
        />
      )}

      <div className="relative border-b border-border bg-gradient-to-b from-muted/50 to-background">
        <div className="container py-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-primary/10">
                <Swords className="w-10 h-10 text-primary" />
              </div>
              <div>
                <h1 className="font-display text-5xl tracking-wider">
                  UFC<span className="text-primary">/MMA</span>
                </h1>
                <p className="text-muted-foreground mt-1">Combat Decision Engine — Datos Reales</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <OwnerModeToggle isOwner={isOwner} ownerModeActive={ownerModeActive} onToggle={toggleOwnerMode} />
              <Button onClick={handleSync} disabled={syncing} variant="outline" className="gap-2">
                <RefreshCw className={cn("w-4 h-4", syncing && "animate-spin")} />
                {syncing ? 'Sincronizando...' : 'Sync APIs'}
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">{fights?.length || 0} Combates</span>
            </div>
            {hasMarketPicks && !isDefensiveDay && (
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
            {isDefensiveDay && (
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-warning" />
                <span className="text-warning">Día Defensivo Activo</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="container mt-8">
        {!isDefensiveDay && combinationsData.qualifyingPicks >= 2 && (
          <CombinationsPanel data={combinationsData} className="mb-6" />
        )}

        {/* Track Record — Real data or empty state */}
        <div className="grid md:grid-cols-[1fr,300px] gap-4 mb-6">
          {trackRecord ? (
            <TrackRecordPanel metrics={{
              totalPicks: trackRecord.total_picks || 0,
              winningPicks: trackRecord.winning_picks || 0,
              losingPicks: trackRecord.losing_picks || 0,
              pushPicks: trackRecord.push_picks || 0,
              winRate: trackRecord.total_picks > 0 ? ((trackRecord.winning_picks || 0) / trackRecord.total_picks) * 100 : 0,
              totalStake: trackRecord.total_stake || 0,
              totalReturn: trackRecord.total_return || 0,
              roi: trackRecord.roi || 0,
              yield: trackRecord.yield || 0,
              maxDrawdown: trackRecord.max_drawdown || 0,
              currentDrawdown: 0,
              eventsSkipped: trackRecord.events_skipped || 0,
              eventsTotal: trackRecord.events_total || 0,
              skipRate: trackRecord.skip_rate || 0,
              longestWinStreak: 0,
              longestLoseStreak: 0,
              averageOdds: 0,
            }} />
          ) : (
            <div className="rounded-lg border border-border bg-card p-6 text-center">
              <p className="text-sm text-muted-foreground">
                Track record no disponible. El sistema aún no tiene histórico real.
              </p>
            </div>
          )}
          <UserRiskMeter riskState={riskState} warning={riskWarning} />
        </div>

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
            <div className="space-y-8">
              {filteredFights.map((fight) => (
                <FightCard
                  key={fight.id}
                  fight={fight}
                  decision={fight.systemDecision}
                  isActive={fight.id === activeFightId}
                  isDefensiveDay={isDefensiveDay}
                  riskBlocked={riskBlocked}
                  ownerModeActive={ownerModeActive}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
