import React from 'react';
import { Brain } from 'lucide-react';
import { InfernoDecision } from '@/components/InfernoDecision';
import { MarketTrapAlert } from '@/components/MarketTrapAlert';
import { WhyDiscarded } from '@/components/WhyDiscarded';
import { CIEAnalysisPanel } from '@/components/CIEAnalysisPanel';
import { MarketEnginePanel } from '@/components/MarketEnginePanel';
import { cn } from '@/lib/utils';
import type { DecisionOutput } from '@/engines/infernoDecisionEngine';

interface FightCardProps {
  fight: {
    id: string;
    fighter1_name: string;
    fighter2_name: string;
    weight_class: string | null;
    event: { name: string; event_date: string; sport: string } | null;
    fighter1: any;
    fighter2: any;
    combat_read: any;
    market_evaluation: any;
  };
  decision: DecisionOutput;
  isActive?: boolean;
  isDefensiveDay?: boolean;
  riskBlocked?: boolean;
}

export function FightCard({
  fight,
  decision,
  isActive = false,
  isDefensiveDay = false,
  riskBlocked = false,
}: FightCardProps) {
  const showMarket = !!fight.market_evaluation && fight.market_evaluation.block_reason !== 'NO_MARKET';
  const showBetCTA = decision.showBetCTA && !isDefensiveDay && !riskBlocked;
  const isNoTocar = decision.decision === 'NO_TOCAR';

  return (
    <div
      id={`fight-${fight.id}`}
      className={cn(
        'border border-border rounded-lg overflow-hidden bg-card',
        isActive && 'ring-1 ring-primary/30'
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
        {/* Decision */}
        <InfernoDecision
          decision={decision.decision}
          reason={decision.reason}
          reasons={decision.reasons}
          discardedReasons={decision.discardedReasons}
          marketTrap={decision.marketTrap}
          fighterName={showBetCTA ? fight.combat_read?.predicted_winner_name : undefined}
        />

        {/* Market Trap */}
        {decision.marketTrap && <MarketTrapAlert trap={decision.marketTrap} />}

        {/* Why Discarded */}
        {isNoTocar && decision.discardedReasons.length > 0 && (
          <WhyDiscarded
            reasons={decision.discardedReasons}
            fighterName={fight.fighter1_name}
          />
        )}

        {/* CIE Analysis */}
        {fight.combat_read && fight.combat_read.combat_score > 0 && fight.fighter1 && fight.fighter2 ? (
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
        ) : fight.combat_read ? (
          <div className="p-4 bg-warning/10 rounded-lg border border-warning/30">
            <div className="flex items-center gap-2 mb-1">
              <Brain className="w-5 h-5 text-warning" />
              <span className="text-sm font-medium text-warning">⚠️ LOW DATA</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Datos limitados — análisis basado en odds de mercado. El pick se muestra como OBSERVAR.
            </p>
          </div>
        ) : (
          <div className="p-4 bg-muted/20 rounded-lg text-center">
            <Brain className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Sin datos de combate disponibles</p>
          </div>
        )}

        {/* Market Engine */}
        {showMarket && fight.market_evaluation && (
          <MarketEnginePanel
            pickType={fight.market_evaluation.pick_type}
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
}
