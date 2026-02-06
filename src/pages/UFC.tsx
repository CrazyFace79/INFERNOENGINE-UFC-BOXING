import { useEffect, useMemo, useState } from 'react';
import { Swords, Brain, DollarSign, Flame, RefreshCw, Database, Shield } from 'lucide-react';
import { CIEAnalysisPanel } from '@/components/CIEAnalysisPanel';
import { MarketEnginePanel } from '@/components/MarketEnginePanel';
import { InfernoDecision } from '@/components/InfernoDecision';
import { DefensiveDayBanner } from '@/components/DefensiveDayBanner';
import { MarketTrapAlert } from '@/components/MarketTrapAlert';
import { WhyDiscarded } from '@/components/WhyDiscarded';
import { TrackRecordPanel } from '@/components/TrackRecordPanel';
import { UserRiskMeter } from '@/components/UserRiskMeter';
import { OwnerModeToggle } from '@/components/OwnerModeToggle';
import { FightsControls, type FightFiltersState } from '@/components/FightsControls';
import { CombinationsPanel } from '@/components/CombinationsPanel';
import { useFightsData, useSyncData } from '@/hooks/useFightsData';
import { useDefensiveDay, useUserRisk, useOwnerMode, calculateFightDecision } from '@/hooks/useDecisionSystem';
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
  
  // Decision system hooks
  const { data: defensiveDay } = useDefensiveDay();
  const { riskState, warning: riskWarning, isBlocked: riskBlocked } = useUserRisk();
  const { isOwner, ownerModeActive, toggleOwnerMode } = useOwnerMode();

  const handleSync = async () => {
    setSyncing(true);
    
    const timeoutId = setTimeout(() => {
      toast.error('La sincronización está tardando más de lo esperado...');
    }, 30000); // Aviso a los 30s
    
    try {
      // Timeout global de 90 segundos
      const syncPromise = (async () => {
        await fullSync();
        const { supabase } = await import('@/integrations/supabase/client');
        await supabase.functions.invoke('generate-system-decisions');
        await refetch();
      })();
      
      await Promise.race([
        syncPromise,
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Timeout: >90s')), 90000)
        )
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

  // Calculate decisions for each fight
  const fightsWithDecisions = useMemo(() => {
    return (fights || []).map(fight => {
      const decision = calculateFightDecision(
        fight.combat_read,
        fight.market_evaluation,
        riskState.riskScore
      );
      return { ...fight, systemDecision: decision };
    });
  }, [fights, riskState.riskScore]);

  const marketPicks = useMemo(() => {
    return fightsWithDecisions.filter(f => 
      f.systemDecision.decision === 'APOSTAR'
    );
  }, [fightsWithDecisions]);

  const killShots = marketPicks.filter(f => f.market_evaluation?.pick_type === 'KILL_SHOT');
  const valuePlays = marketPicks.filter(f => f.market_evaluation?.pick_type === 'VALUE_PLAY');
  const hasMarketPicks = marketPicks.length > 0;

  // Generate optimal combinations from qualifying picks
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
  
  // Check if defensive day - handle both API and fallback shapes
  const isDefensiveDay = (() => {
    if (!defensiveDay) return !hasMarketPicks;
    if ('is_defensive' in defensiveDay) return defensiveDay.is_defensive;
    return !hasMarketPicks;
  })();

  const [filters, setFilters] = useState<FightFiltersState>({
    weightClass: 'ALL',
    pick: 'ALL',
    from: '',
    to: '',
  });
  const [activeFightId, setActiveFightId] = useState<string | null>(null);

  const weightOptions = useMemo(() => {
    const set = new Set<string>();
    (fights || []).forEach(f => {
      if (f.weight_class) set.add(f.weight_class);
    });
    return Array.from(set).sort();
  }, [fights]);

  const filteredFights = useMemo(() => {
    const fromTs = filters.from ? new Date(filters.from).getTime() : null;
    const toTs = filters.to ? new Date(filters.to).getTime() + 24 * 60 * 60 * 1000 - 1 : null;

    return fightsWithDecisions.filter(f => {
      // Weight
      if (filters.weightClass !== 'ALL') {
        if ((f.weight_class || '') !== filters.weightClass) return false;
      }

      // Date
      const eventDate = f.event?.event_date ? new Date(f.event.event_date).getTime() : null;
      if (fromTs !== null && eventDate !== null && eventDate < fromTs) return false;
      if (toTs !== null && eventDate !== null && eventDate > toTs) return false;

      // Pick - filter by decision
      if (filters.pick === 'KILL_SHOT' && f.market_evaluation?.pick_type !== 'KILL_SHOT') return false;
      if (filters.pick === 'VALUE_PLAY' && f.market_evaluation?.pick_type !== 'VALUE_PLAY') return false;
      if (filters.pick === 'BETTABLE' && f.systemDecision.decision !== 'APOSTAR') return false;
      if (filters.pick === 'NO_MARKET' && f.market_evaluation?.block_reason !== 'NO_MARKET') return false;

      return true;
    });
  }, [fightsWithDecisions, filters]);

  useEffect(() => {
    if (!filteredFights.length) {
      setActiveFightId(null);
      return;
    }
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
    const el = document.getElementById(`fight-${id}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const goPrev = () => {
    if (!filteredFights.length) return;
    if (activeIndex <= 0) return;
    const id = filteredFights[activeIndex - 1].id;
    setActiveFightId(id);
    scrollToFight(id);
  };

  const goNext = () => {
    if (!filteredFights.length) return;
    if (activeIndex >= filteredFights.length - 1) return;
    const id = filteredFights[activeIndex + 1].id;
    setActiveFightId(id);
    scrollToFight(id);
  };

  // Mock track record for now
  const mockTrackRecord = {
    totalPicks: 47,
    winningPicks: 31,
    losingPicks: 14,
    pushPicks: 2,
    winRate: 68.9,
    totalStake: 47,
    totalReturn: 12.4,
    roi: 26.4,
    yield: 0.26,
    maxDrawdown: 4.2,
    currentDrawdown: 0.8,
    eventsSkipped: 89,
    eventsTotal: 136,
    skipRate: 65.4,
    longestWinStreak: 7,
    longestLoseStreak: 3,
    averageOdds: 1.87,
  };

  return (
    <div className="min-h-screen pb-12">
      {/* Defensive Day Banner */}
      {isDefensiveDay && !ownerModeActive && (
        <DefensiveDayBanner 
          reason={defensiveDay?.reason || 'No hay picks con edge válido para hoy'}
          severity={riskBlocked ? 'critical' : 'normal'}
        />
      )}

      {/* Hero Header */}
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
                <p className="text-muted-foreground mt-1">
                  Combat Intelligence Engine — Datos Reales
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <OwnerModeToggle 
                isOwner={isOwner}
                ownerModeActive={ownerModeActive}
                onToggle={toggleOwnerMode}
              />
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
        {/* Combinations Panel - Prominente arriba */}
        {!isDefensiveDay && combinationsData.qualifyingPicks >= 2 && (
          <CombinationsPanel data={combinationsData} className="mb-6" />
        )}

        {/* Track Record & Risk Meter */}
        <div className="grid md:grid-cols-[1fr,300px] gap-4 mb-6">
          <TrackRecordPanel metrics={mockTrackRecord} />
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
              {filteredFights.map((fight) => {
                const isActive = fight.id === activeFightId;
                const showMarket = !!fight.market_evaluation && fight.market_evaluation.block_reason !== 'NO_MARKET';
                const decision = fight.systemDecision;
                const showBetCTA = decision.showBetCTA && !isDefensiveDay && !riskBlocked;

                return (
                  <div
                    key={fight.id}
                    id={`fight-${fight.id}`}
                    className={cn(
                      "border border-border rounded-lg overflow-hidden bg-card",
                      isActive && "ring-1 ring-primary/30"
                    )}
                  >
                    {/* Fight Header */}
                    <div className="p-4 bg-muted/30 border-b border-border">
                      <p className="text-xs text-muted-foreground mb-1">{fight.event?.name}</p>
                      <h3 className="text-xl font-bold">
                        {fight.fighter1_name} <span className="text-muted-foreground">vs</span> {fight.fighter2_name}
                      </h3>
                      {fight.weight_class && (
                        <p className="text-sm text-muted-foreground">{fight.weight_class}</p>
                      )}
                    </div>

                    <div className="p-4 space-y-4">
                      {/* DECISIÓN INFERNO - Bloque dominante */}
                      <InfernoDecision
                        decision={decision.decision}
                        reason={decision.reason}
                        reasons={decision.reasons}
                        discardedReasons={decision.discardedReasons}
                        marketTrap={decision.marketTrap}
                        fighterName={showBetCTA ? fight.combat_read?.predicted_winner_name : undefined}
                      />

                      {/* Market Trap Alert (si detectado) */}
                      {decision.marketTrap && (
                        <MarketTrapAlert trap={decision.marketTrap} />
                      )}

                      {/* Why Discarded (si NO_TOCAR) */}
                      {decision.decision === 'NO_TOCAR' && decision.discardedReasons.length > 0 && (
                        <WhyDiscarded 
                          reasons={decision.discardedReasons}
                          fighterName={fight.fighter1_name}
                        />
                      )}

                      {/* CIE Analysis - Always visible, expandible & auditable */}
                      {fight.combat_read && fight.fighter1 && fight.fighter2 ? (
                        <CIEAnalysisPanel
                          fighter1={fight.fighter1}
                          fighter2={fight.fighter2}
                          f1Factors={{
                            momentum: fight.combat_read.f1_momentum,
                            victoryMethod: fight.combat_read.f1_victory_method,
                            lossMethod: fight.combat_read.f1_loss_method,
                            durability: fight.combat_read.f1_durability,
                            styleMatchup: fight.combat_read.f1_style_matchup,
                            ageWear: fight.combat_read.f1_age_wear,
                            totalScore: fight.combat_read.f1_total_score,
                          }}
                          f2Factors={{
                            momentum: fight.combat_read.f2_momentum,
                            victoryMethod: fight.combat_read.f2_victory_method,
                            lossMethod: fight.combat_read.f2_loss_method,
                            durability: fight.combat_read.f2_durability,
                            styleMatchup: fight.combat_read.f2_style_matchup,
                            ageWear: fight.combat_read.f2_age_wear,
                            totalScore: fight.combat_read.f2_total_score,
                          }}
                          f1Strengths={fight.combat_read.f1_strengths}
                          f1Weaknesses={fight.combat_read.f1_weaknesses}
                          f2Strengths={fight.combat_read.f2_strengths}
                          f2Weaknesses={fight.combat_read.f2_weaknesses}
                          predictedWinner={fight.combat_read.predicted_winner_name}
                          likelyFinish={fight.combat_read.likely_finish}
                          reasoning={fight.combat_read.reasoning}
                          dataConfidence={fight.combat_read.data_confidence as 'HIGH' | 'MEDIUM' | 'LOW'}
                        />
                      ) : (
                        <div className="p-4 bg-muted/20 rounded-lg text-center">
                          <Brain className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />
                          <p className="text-sm text-muted-foreground">Análisis CIE pendiente</p>
                        </div>
                      )}

                      {/* Market Engine - Solo si hay mercado Y decisión permite verlo */}
                      {showMarket && fight.market_evaluation && (ownerModeActive || decision.decision !== 'NO_TOCAR') && (
                        <MarketEnginePanel
                          pickType={fight.market_evaluation.pick_type as any}
                          betAllowed={decision.showBetCTA && !isDefensiveDay}
                          blockReason={!showBetCTA ? (decision.reason || fight.market_evaluation.block_reason || undefined) : undefined}
                          ourProbability={fight.market_evaluation.our_probability || undefined}
                          impliedProbability={fight.market_evaluation.implied_probability || undefined}
                          bestOdds={fight.market_evaluation.best_odds || undefined}
                          bookmaker={fight.market_evaluation.bookmaker || undefined}
                          ev={fight.market_evaluation.ev || undefined}
                          kelly={fight.market_evaluation.kelly || undefined}
                          edge={fight.market_evaluation.edge || undefined}
                          bookmakerCount={fight.market_evaluation.bookmaker_count}
                          pinnacleIncluded={fight.market_evaluation.pinnacle_included}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {adminMode && (
          <div className="mt-8 p-4 border border-primary/30 rounded-lg bg-primary/5">
            <p className="text-sm text-muted-foreground">
              <span className="text-primary font-semibold">MODO PERSONAL ACTIVO</span>
              {' '}— Datos reales desde The Odds API + SportAPI
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
