import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { makeDecision, type PickData, type BetDecision } from '@/lib/engines/decisionAdvisor';
import { type RiskMode, type BankrollState, getRiskModeConfig } from '@/lib/engines/riskManager';
import { Brain, DollarSign, Flame, AlertTriangle, CheckCircle2, XCircle, TrendingUp, Shield, Zap, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export function DecisionTodayPage() {
  const [decision, setDecision] = useState<BetDecision | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<RiskMode>('NORMAL');
  const [expandedPick, setExpandedPick] = useState<string | null>(null);

  // Mock bankroll - in production this would come from settings/db
  const bankroll: BankrollState = {
    total: 1000,
    initialCapital: 1000,
    currentDrawdown: 0.05,
    maxDrawdown: 0.40,
  };

  useEffect(() => {
    fetchDecision();
  }, [mode]);

  const fetchDecision = async () => {
    setLoading(true);
    try {
      // Fetch market evaluations with related data
      const { data: evaluations, error } = await supabase
        .from('market_evaluations')
        .select(`
          *,
          combat_reads!combat_read_id (
            *,
            fights!fight_id (
              *,
              events!event_id (*)
            )
          )
        `)
        .eq('bet_allowed', true)
        .order('ev', { ascending: false });

      if (error) throw error;

      // Transform to PickData format
      const picks: PickData[] = (evaluations || []).map((eval_: any) => {
        const combatRead = eval_.combat_reads;
        const fight = combatRead?.fights;
        const event = fight?.events;

        return {
          id: eval_.id,
          fightId: eval_.fight_id || '',
          fighter: combatRead?.predicted_winner_name || 'Unknown',
          opponent: combatRead?.predicted_winner_name === fight?.fighter1_name 
            ? fight?.fighter2_name 
            : fight?.fighter1_name || 'Unknown',
          eventName: event?.name || 'Unknown Event',
          eventDate: event?.event_date || new Date().toISOString(),
          sport: event?.sport === 'boxing' ? 'boxing' : 'ufc',
          combatScore: combatRead?.combat_score || 0,
          confidence: combatRead?.confidence || 0,
          ev: (eval_.ev || 0) / 100, // Convert from percentage
          odds: eval_.best_odds ? (eval_.best_odds > 0 ? (eval_.best_odds / 100) + 1 : (100 / Math.abs(eval_.best_odds)) + 1) : 1.5,
          edge: eval_.edge || 0,
          pickType: eval_.pick_type === 'KILL_SHOT' ? 'KILL_SHOT' : 'VALUE_PLAY',
          pinnacleIncluded: eval_.pinnacle_included || false,
          bookmakerCount: eval_.bookmaker_count || 0,
          volatility: 'MEDIUM' as const,
          isLateSteam: false,
        };
      });

      const result = makeDecision(picks, bankroll, mode);
      setDecision(result);
    } catch (err) {
      console.error('Error fetching decision:', err);
      setDecision({
        decision: 'NO_BET',
        reason: 'Error al cargar datos',
        picks: [],
        totalStake: 0,
        summary: 'No se pudieron obtener las evaluaciones.',
      });
    } finally {
      setLoading(false);
    }
  };

  const modeConfig = getRiskModeConfig(mode);

  const ModeButton = ({ m, icon: Icon }: { m: RiskMode; icon: any }) => (
    <Button
      variant={mode === m ? 'default' : 'secondary'}
      size="sm"
      onClick={() => setMode(m)}
      className={mode === m ? 'ember-glow' : ''}
    >
      <Icon className="w-4 h-4 mr-1" />
      {m}
    </Button>
  );

  if (loading) {
    return (
      <div className="container py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <Brain className="w-12 h-12 text-primary animate-pulse mx-auto mb-4" />
            <p className="text-muted-foreground">Analizando mercado...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8 max-w-4xl">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="font-display text-5xl tracking-wider mb-2">
          DECISIÓN <span className="text-primary">HOY</span>
        </h1>
        <p className="text-muted-foreground">
          {new Date().toLocaleDateString('es-ES', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </p>
      </div>

      {/* Mode Selector */}
      <div className="card-inferno rounded-xl p-4 mb-6">
        <p className="text-sm text-muted-foreground mb-3">Modo de Riesgo</p>
        <div className="flex gap-2 flex-wrap">
          <ModeButton m="CONSERVADOR" icon={Shield} />
          <ModeButton m="NORMAL" icon={TrendingUp} />
          <ModeButton m="AGRESIVO" icon={Zap} />
        </div>
        <p className="text-xs text-muted-foreground mt-3">
          {modeConfig.description}
        </p>
      </div>

      {/* Main Decision Card */}
      <div className={`rounded-2xl p-8 mb-6 relative overflow-hidden ${
        decision?.decision === 'BET' 
          ? 'bg-gradient-to-br from-success/20 to-success/5 border-2 border-success'
          : 'bg-gradient-to-br from-destructive/20 to-destructive/5 border-2 border-destructive'
      }`}>
        {/* Background glow */}
        <div className={`absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl ${
          decision?.decision === 'BET' ? 'bg-success/10' : 'bg-destructive/10'
        }`} />

        <div className="relative text-center">
          {decision?.decision === 'BET' ? (
            <>
              <CheckCircle2 className="w-20 h-20 text-success mx-auto mb-4" />
              <h2 className="font-display text-6xl text-success mb-2">
                ✅ HOY SE APUESTA
              </h2>
            </>
          ) : (
            <>
              <XCircle className="w-20 h-20 text-destructive mx-auto mb-4" />
              <h2 className="font-display text-6xl text-destructive mb-2">
                ❌ HOY NO SE APUESTA
              </h2>
            </>
          )}

          <p className="text-lg text-muted-foreground mb-4">
            {decision?.summary}
          </p>

          <p className="text-sm text-muted-foreground">
            {decision?.reason}
          </p>
        </div>
      </div>

      {/* Picks Section */}
      {decision?.decision === 'BET' && decision.picks.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-2xl">
              PICKS EJECUTABLES
            </h3>
            <Badge variant="secondary" className="font-mono">
              Total Stake: ${decision.totalStake.toFixed(2)}
            </Badge>
          </div>

          {decision.picks.map((pick) => (
            <div 
              key={pick.id}
              className={`card-inferno rounded-xl overflow-hidden ${
                pick.pickType === 'KILL_SHOT' ? 'border-l-4 border-l-combat-kill' : 'border-l-4 border-l-combat-value'
              }`}
            >
              {/* Header */}
              <button
                onClick={() => setExpandedPick(expandedPick === pick.id ? null : pick.id)}
                className="w-full p-4 flex items-center justify-between hover:bg-muted/20 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {pick.pickType === 'KILL_SHOT' ? (
                    <Flame className="w-6 h-6 text-combat-kill animate-pulse-ember" />
                  ) : (
                    <DollarSign className="w-6 h-6 text-combat-value" />
                  )}
                  <div className="text-left">
                    <div className="font-display text-xl">
                      {pick.fighter}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      vs {pick.opponent} · {pick.eventName}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="font-mono text-lg text-success">
                      ${pick.stake.stake.toFixed(2)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {(pick.stake.stakePercent * 100).toFixed(1)}% bankroll
                    </div>
                  </div>
                  {expandedPick === pick.id ? (
                    <ChevronUp className="w-5 h-5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
              </button>

              {/* Expanded Details */}
              {expandedPick === pick.id && (
                <div className="px-4 pb-4 border-t border-border">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                    <div className="bg-muted/30 rounded-lg p-3">
                      <p className="text-xs text-muted-foreground uppercase">Combat Score</p>
                      <p className="font-mono text-lg">{pick.combatScore}</p>
                    </div>
                    <div className="bg-muted/30 rounded-lg p-3">
                      <p className="text-xs text-muted-foreground uppercase">EV</p>
                      <p className="font-mono text-lg text-success">+{(pick.ev * 100).toFixed(1)}%</p>
                    </div>
                    <div className="bg-muted/30 rounded-lg p-3">
                      <p className="text-xs text-muted-foreground uppercase">Odds</p>
                      <p className="font-mono text-lg">{pick.odds.toFixed(2)}</p>
                    </div>
                    <div className="bg-muted/30 rounded-lg p-3">
                      <p className="text-xs text-muted-foreground uppercase">Edge</p>
                      <p className="font-mono text-lg text-primary">+{pick.edge.toFixed(1)}%</p>
                    </div>
                  </div>

                  <div className="mt-4 p-3 bg-muted/20 rounded-lg">
                    <p className="text-xs text-muted-foreground uppercase mb-1">Cálculo Stake</p>
                    <p className="text-sm font-mono">{pick.stake.reasoning}</p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Badge variant={pick.pickType === 'KILL_SHOT' ? 'default' : 'secondary'}>
                      {pick.pickType}
                    </Badge>
                    <Badge variant={pick.pinnacleIncluded ? 'outline' : 'destructive'}>
                      {pick.pinnacleIncluded ? 'Pinnacle ✓' : 'Sin Pinnacle'}
                    </Badge>
                    <Badge variant="outline">
                      {pick.bookmakerCount} casas
                    </Badge>
                    <Badge variant="outline">
                      {pick.sport.toUpperCase()}
                    </Badge>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Bankroll Info */}
      <div className="card-inferno rounded-xl p-4 mt-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Bankroll Actual</p>
            <p className="font-mono text-2xl">${bankroll.total.toFixed(2)}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Drawdown</p>
            <p className={`font-mono text-2xl ${
              bankroll.currentDrawdown > 0.20 ? 'text-destructive' : 
              bankroll.currentDrawdown > 0.10 ? 'text-warning' : 'text-success'
            }`}>
              {(bankroll.currentDrawdown * 100).toFixed(1)}%
            </p>
          </div>
        </div>
        {bankroll.currentDrawdown > 0.10 && (
          <div className="mt-3 flex items-center gap-2 text-warning text-sm">
            <AlertTriangle className="w-4 h-4" />
            <span>Drawdown elevado — stakes reducidos automáticamente</span>
          </div>
        )}
      </div>
    </div>
  );
}
