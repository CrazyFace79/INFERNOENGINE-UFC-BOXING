import { useEffect, useMemo, useState } from 'react';
import { Shield, Brain, DollarSign, Flame, RefreshCw, Database } from 'lucide-react';
import { CIEAnalysisPanel } from '@/components/CIEAnalysisPanel';
import { MarketEnginePanel } from '@/components/MarketEnginePanel';
import { InfernoDecision } from '@/components/InfernoDecision';
import { DefensiveDayBanner } from '@/components/DefensiveDayBanner';
import { WhyDiscarded } from '@/components/WhyDiscarded';
import { FightsControls, type FightFiltersState } from '@/components/FightsControls';
import { useFightsData, useSyncBoxingData } from '@/hooks/useFightsData';
import { useDefensiveDay, useUserRisk, calculateFightDecision } from '@/hooks/useDecisionSystem';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface BoxingPageProps {
  adminMode: boolean;
}

export function BoxingPage({ adminMode }: BoxingPageProps) {
  const { data: fights, isLoading, refetch } = useFightsData('boxing');
  const { fullSync } = useSyncBoxingData();
  const [syncing, setSyncing] = useState(false);
  
  // Decision system hooks
  const { data: defensiveDay } = useDefensiveDay();
  const { riskState, warning: riskWarning, isBlocked: riskBlocked } = useUserRisk();

  const handleSync = async () => {
    setSyncing(true);
    try {
      await fullSync();
      const { supabase } = await import('@/integrations/supabase/client');
      await supabase.functions.invoke('generate-system-decisions');
      await refetch();
    } catch (e) {
      console.error('Sync error:', e);
    }
    setSyncing(false);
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

  // Check if defensive day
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
      if (filters.weightClass !== 'ALL') {
        if ((f.weight_class || '') !== filters.weightClass) return false;
      }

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

  return (
    <div className="min-h-screen pb-12">
      {/* Defensive Day Banner */}
      {isDefensiveDay && (
        <DefensiveDayBanner 
          reason={defensiveDay && 'reason' in defensiveDay ? defensiveDay.reason || 'No hay picks con edge válido' : 'No hay picks con edge válido'}
          severity={riskBlocked ? 'critical' : 'normal'}
        />
      )}

      {/* Hero Header */}
      <div className="relative border-b border-border bg-gradient-to-b from-muted/50 to-background">
        <div className="container py-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-primary/10 ember-glow">
                <Shield className="w-10 h-10 text-primary" />
              </div>
              <div>
                <h1 className="font-display text-5xl tracking-wider">
                  BOXING<span className="text-primary">/BOXEO</span>
                </h1>
                <p className="text-muted-foreground mt-1">
                  Combat Intelligence Engine — Datos Reales
                </p>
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
          </div>
        </div>
      </div>

      <div className="container mt-8">
        {isLoading ? (
          <div className="text-center py-12">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">Cargando datos reales...</p>
          </div>
        ) : !fights?.length ? (
          <div className="text-center py-12 border border-dashed rounded-lg">
            <Database className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">Sin datos</h3>
            <p className="text-muted-foreground mb-4">Pulsa "Sync APIs" para cargar eventos de Boxing</p>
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
                      {/* DECISIÓN INFERNO */}
                      <InfernoDecision
                        decision={decision.decision}
                        reason={decision.reason}
                        reasons={decision.reasons}
                        discardedReasons={decision.discardedReasons}
                        marketTrap={decision.marketTrap}
                        fighterName={showBetCTA ? fight.combat_read?.predicted_winner_name : undefined}
                      />

                      {/* Why Discarded */}
                      {decision.decision === 'NO_TOCAR' && decision.discardedReasons.length > 0 && (
                        <WhyDiscarded 
                          reasons={decision.discardedReasons}
                          fighterName={fight.fighter1_name}
                        />
                      )}

                      {/* CIE Analysis */}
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

                      {/* Market Engine */}
                      {showMarket && fight.market_evaluation && decision.decision !== 'NO_TOCAR' && (
                        <MarketEnginePanel
                          pickType={fight.market_evaluation.pick_type as any}
                          betAllowed={decision.showBetCTA && !isDefensiveDay}
                          blockReason={!showBetCTA ? (decision.reason || undefined) : undefined}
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
              {' '}— Datos reales desde The Odds API
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
