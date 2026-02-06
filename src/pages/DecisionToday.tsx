import { useState, useMemo } from 'react';
import { 
  Brain, 
  DollarSign, 
  Flame, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  TrendingUp, 
  Shield, 
  Zap, 
  Eye,
  Download,
  Lock,
  BarChart3
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { InfernoDecision } from '@/components/InfernoDecision';
import { DefensiveDayBanner } from '@/components/DefensiveDayBanner';
import { TrackRecordPanel } from '@/components/TrackRecordPanel';
import { UserRiskMeter } from '@/components/UserRiskMeter';
import { useFightsData } from '@/hooks/useFightsData';
import { useDefensiveDay, useUserRisk, calculateFightDecision } from '@/hooks/useDecisionSystem';
import { cn } from '@/lib/utils';

type RiskMode = 'CONSERVADOR' | 'NORMAL' | 'AGRESIVO';

export function DecisionTodayPage() {
  const { data: ufcFights } = useFightsData('ufc');
  const { data: boxingFights } = useFightsData('boxing');
  const { data: defensiveDay } = useDefensiveDay();
  const { riskState, warning: riskWarning } = useUserRisk();
  
  const [mode, setMode] = useState<RiskMode>('NORMAL');

  // Combine all fights and calculate decisions
  const allFightsWithDecisions = useMemo(() => {
    const allFights = [...(ufcFights || []), ...(boxingFights || [])];
    return allFights.map(fight => {
      const decision = calculateFightDecision(
        fight.combat_read,
        fight.market_evaluation,
        riskState.riskScore
      );
      return { 
        ...fight, 
        systemDecision: decision,
        sport: fight.event?.sport || 'ufc'
      };
    });
  }, [ufcFights, boxingFights, riskState.riskScore]);

  // Filter by decision type
  const apostarPicks = allFightsWithDecisions.filter(f => f.systemDecision.decision === 'APOSTAR');
  const observarPicks = allFightsWithDecisions.filter(f => f.systemDecision.decision === 'OBSERVAR');
  const noTocarPicks = allFightsWithDecisions.filter(f => f.systemDecision.decision === 'NO_TOCAR');

  // Determine if defensive day
  const isDefensiveDay = (() => {
    if (!defensiveDay) return apostarPicks.length === 0;
    if ('is_defensive' in defensiveDay) return defensiveDay.is_defensive;
    return apostarPicks.length === 0;
  })();

  const defensiveReason = (() => {
    if (!defensiveDay) return 'No hay picks con edge válido para hoy';
    if ('reason' in defensiveDay && defensiveDay.reason) return defensiveDay.reason;
    return 'No hay picks con edge válido para hoy';
  })();

  // Calculate stake based on mode
  const getStakeMultiplier = () => {
    switch (mode) {
      case 'CONSERVADOR': return 0.5;
      case 'NORMAL': return 1.0;
      case 'AGRESIVO': return 1.5;
    }
  };

  // Mock track record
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

  const ModeButton = ({ m, icon: Icon }: { m: RiskMode; icon: React.ElementType }) => (
    <Button
      variant={mode === m ? 'default' : 'outline'}
      size="sm"
      onClick={() => setMode(m)}
      className={cn(
        'gap-2',
        mode === m && 'ring-2 ring-primary/30'
      )}
    >
      <Icon className="w-4 h-4" />
      {m}
    </Button>
  );

  return (
    <div className="min-h-screen pb-12">
      {/* Defensive Day Banner - Dominant */}
      {isDefensiveDay && (
        <DefensiveDayBanner 
          reason={defensiveReason}
          severity={riskState.riskScore > 80 ? 'critical' : 'normal'}
        />
      )}

      <div className="container py-8 max-w-5xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="font-display text-5xl tracking-wider mb-2">
            DECISIÓN <span className="text-primary">INFERNO</span>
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

        {/* Risk Mode Selector */}
        <div className="card-inferno rounded-xl p-4 mb-6">
          <p className="text-sm text-muted-foreground mb-3">Modo de Riesgo</p>
          <div className="flex gap-2 flex-wrap">
            <ModeButton m="CONSERVADOR" icon={Shield} />
            <ModeButton m="NORMAL" icon={TrendingUp} />
            <ModeButton m="AGRESIVO" icon={Zap} />
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            {mode === 'CONSERVADOR' && 'Stakes reducidos, edge mínimo 8%, máxima protección de bankroll'}
            {mode === 'NORMAL' && 'Balance entre riesgo y rentabilidad, edge mínimo 6%'}
            {mode === 'AGRESIVO' && 'Stakes elevados, edge mínimo 5%, mayor exposición'}
          </p>
        </div>

        {/* Main Decision Card */}
        <div className={cn(
          'rounded-2xl p-8 mb-6 relative overflow-hidden border-2',
          isDefensiveDay 
            ? 'bg-gradient-to-br from-destructive/20 to-destructive/5 border-destructive'
            : apostarPicks.length > 0
              ? 'bg-gradient-to-br from-success/20 to-success/5 border-success'
              : 'bg-gradient-to-br from-warning/20 to-warning/5 border-warning'
        )}>
          {/* Background glow */}
          <div className={cn(
            'absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl',
            isDefensiveDay ? 'bg-destructive/10' : apostarPicks.length > 0 ? 'bg-success/10' : 'bg-warning/10'
          )} />

          <div className="relative text-center">
            {isDefensiveDay ? (
              <>
                <XCircle className="w-20 h-20 text-destructive mx-auto mb-4" />
                <h2 className="font-display text-5xl text-destructive mb-2">
                  🔴 HOY NO SE APUESTA
                </h2>
                <p className="text-lg text-muted-foreground mb-4">
                  No apostar también es una decisión.
                </p>
                <p className="text-sm text-muted-foreground">
                  {defensiveReason}
                </p>
              </>
            ) : apostarPicks.length > 0 ? (
              <>
                <CheckCircle2 className="w-20 h-20 text-success mx-auto mb-4" />
                <h2 className="font-display text-5xl text-success mb-2">
                  🟢 APOSTAR
                </h2>
                <p className="text-lg text-muted-foreground mb-4">
                  {apostarPicks.length} pick{apostarPicks.length > 1 ? 's' : ''} con edge confirmado
                </p>
                <div className="flex justify-center gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <Flame className="w-4 h-4 text-primary" />
                    <span>{apostarPicks.filter(p => p.market_evaluation?.pick_type === 'KILL_SHOT').length} Kill Shot</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <DollarSign className="w-4 h-4 text-success" />
                    <span>{apostarPicks.filter(p => p.market_evaluation?.pick_type === 'VALUE_PLAY').length} Value Play</span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <Eye className="w-20 h-20 text-warning mx-auto mb-4" />
                <h2 className="font-display text-5xl text-warning mb-2">
                  🟡 OBSERVAR
                </h2>
                <p className="text-lg text-muted-foreground mb-4">
                  Análisis disponibles, sin picks ejecutables
                </p>
                <p className="text-sm text-muted-foreground">
                  El mercado no ofrece ventaja estadística hoy
                </p>
              </>
            )}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <div className="card-inferno rounded-xl p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <CheckCircle2 className="w-5 h-5 text-success" />
              <span className="text-sm text-muted-foreground">APOSTAR</span>
            </div>
            <p className="font-display text-3xl text-success">{apostarPicks.length}</p>
          </div>
          <div className="card-inferno rounded-xl p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Eye className="w-5 h-5 text-warning" />
              <span className="text-sm text-muted-foreground">OBSERVAR</span>
            </div>
            <p className="font-display text-3xl text-warning">{observarPicks.length}</p>
          </div>
          <div className="card-inferno rounded-xl p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <XCircle className="w-5 h-5 text-destructive" />
              <span className="text-sm text-muted-foreground">NO TOCAR</span>
            </div>
            <p className="font-display text-3xl text-destructive">{noTocarPicks.length}</p>
          </div>
        </div>

        {/* Track Record & Risk */}
        <div className="grid md:grid-cols-[1fr,300px] gap-4 mb-6">
          <TrackRecordPanel metrics={mockTrackRecord} />
          <UserRiskMeter riskState={riskState} warning={riskWarning} />
        </div>

        {/* APOSTAR Picks */}
        {apostarPicks.length > 0 && !isDefensiveDay && (
          <div className="space-y-4 mb-8">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl flex items-center gap-2">
                <CheckCircle2 className="w-6 h-6 text-success" />
                PICKS EJECUTABLES
              </h3>
              <Button variant="outline" size="sm" className="gap-2" disabled={isDefensiveDay}>
                <Download className="w-4 h-4" />
                Exportar
              </Button>
            </div>

            {apostarPicks.map((fight) => (
              <div 
                key={fight.id}
                className={cn(
                  'card-inferno rounded-xl overflow-hidden',
                  fight.market_evaluation?.pick_type === 'KILL_SHOT' 
                    ? 'border-l-4 border-l-primary' 
                    : 'border-l-4 border-l-success'
                )}
              >
                <div className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <Badge variant={fight.market_evaluation?.pick_type === 'KILL_SHOT' ? 'default' : 'secondary'} className="mb-2">
                        {fight.market_evaluation?.pick_type === 'KILL_SHOT' ? (
                          <><Flame className="w-3 h-3 mr-1" /> KILL SHOT</>
                        ) : (
                          <><DollarSign className="w-3 h-3 mr-1" /> VALUE PLAY</>
                        )}
                      </Badge>
                      <p className="text-xs text-muted-foreground">{fight.event?.name}</p>
                      <h4 className="font-display text-xl">
                        {fight.fighter1_name} vs {fight.fighter2_name}
                      </h4>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Stake sugerido</p>
                      <p className="font-mono text-2xl text-success">
                        {(1 * getStakeMultiplier()).toFixed(1)}u
                      </p>
                    </div>
                  </div>

                  <InfernoDecision
                    decision={fight.systemDecision.decision}
                    reason={fight.systemDecision.reason}
                    reasons={fight.systemDecision.reasons}
                    fighterName={fight.combat_read?.predicted_winner_name}
                    compact
                  />

                  <div className="grid grid-cols-4 gap-3 mt-4">
                    <div className="bg-muted/20 rounded p-2 text-center">
                      <p className="text-[10px] text-muted-foreground">CIE</p>
                      <p className="font-mono font-bold">{fight.combat_read?.combat_score || 0}</p>
                    </div>
                    <div className="bg-muted/20 rounded p-2 text-center">
                      <p className="text-[10px] text-muted-foreground">Edge</p>
                      <p className="font-mono font-bold text-success">+{fight.market_evaluation?.edge?.toFixed(1) || 0}%</p>
                    </div>
                    <div className="bg-muted/20 rounded p-2 text-center">
                      <p className="text-[10px] text-muted-foreground">EV</p>
                      <p className="font-mono font-bold text-primary">+{fight.market_evaluation?.ev?.toFixed(1) || 0}%</p>
                    </div>
                    <div className="bg-muted/20 rounded p-2 text-center">
                      <p className="text-[10px] text-muted-foreground">Cuota</p>
                      <p className="font-mono font-bold">{fight.market_evaluation?.best_odds || '—'}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* OBSERVAR Picks */}
        {observarPicks.length > 0 && (
          <div className="space-y-4 mb-8">
            <h3 className="font-display text-2xl flex items-center gap-2">
              <Eye className="w-6 h-6 text-warning" />
              EN OBSERVACIÓN
            </h3>

            <div className="grid md:grid-cols-2 gap-4">
              {observarPicks.slice(0, 6).map((fight) => (
                <div 
                  key={fight.id}
                  className="card-inferno rounded-lg p-4 opacity-80"
                >
                  <p className="text-xs text-muted-foreground mb-1">{fight.event?.name}</p>
                  <h4 className="font-semibold mb-2">
                    {fight.fighter1_name} vs {fight.fighter2_name}
                  </h4>
                  <InfernoDecision
                    decision="OBSERVAR"
                    reason={fight.systemDecision.reason}
                    compact
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* NO TOCAR Summary */}
        {noTocarPicks.length > 0 && (
          <div className="card-inferno rounded-xl p-4">
            <h3 className="font-display text-lg flex items-center gap-2 mb-3">
              <XCircle className="w-5 h-5 text-destructive" />
              DESCARTADOS ({noTocarPicks.length})
            </h3>
            <div className="space-y-2">
              {noTocarPicks.slice(0, 5).map((fight) => (
                <div 
                  key={fight.id}
                  className="flex items-center justify-between py-2 border-b border-border last:border-0"
                >
                  <div>
                    <p className="text-sm">
                      {fight.fighter1_name} vs {fight.fighter2_name}
                    </p>
                    <p className="text-xs text-muted-foreground">{fight.event?.name}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {fight.systemDecision.discardedReasons.slice(0, 1).map((reason, i) => (
                      <Badge key={i} variant="outline" className="text-destructive text-xs">
                        {reason}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {noTocarPicks.length > 5 && (
              <p className="text-xs text-muted-foreground mt-3 text-center">
                +{noTocarPicks.length - 5} más descartados
              </p>
            )}
          </div>
        )}

        {/* Authority Footer */}
        <div className="mt-8 text-center">
          <p className="text-xs text-muted-foreground">
            INFERNO ENGINE v2.0 · Decision Analytics Platform
          </p>
          <p className="text-[10px] text-muted-foreground/70 mt-1">
            Alta probabilidad ≠ buena apuesta · El mercado ya ha reaccionado
          </p>
        </div>
      </div>
    </div>
  );
}
