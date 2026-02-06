import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CombatRead {
  fight_id: string;
  combat_score: number;
  confidence: number;
  data_confidence: string;
  predicted_winner_name: string;
}

interface MarketEval {
  fight_id: string;
  edge: number | null;
  ev: number | null;
  kelly: number | null;
  best_odds: number | null;
  bookmaker_count: number;
  pinnacle_included: boolean;
}

type DecisionState = 'APOSTAR' | 'OBSERVAR' | 'NO_TOCAR';

interface DecisionOutput {
  decision: DecisionState;
  reason: string;
  reasons: string[];
  discardedReasons: string[];
  marketTrapDetected: boolean;
  marketTrapType: string | null;
  marketTrapReason: string | null;
  edgePostMarket: number | null;
  oddsVolatility: number | null;
}

const THRESHOLDS = {
  CIE_MIN_APOSTAR: 72,
  CIE_MIN_OBSERVAR: 55,
  EDGE_MIN_APOSTAR: 5.0,
  EDGE_MIN_OBSERVAR: 2.0,
  EV_MIN_APOSTAR: 6.0,
  MIN_BOOKMAKERS: 3,
};

function calculateDecision(
  combatRead: CombatRead,
  marketEval: MarketEval | null
): DecisionOutput {
  const reasons: string[] = [];
  const discardedReasons: string[] = [];
  let decision: DecisionState = 'OBSERVAR';
  let primaryReason = '';

  // Check data confidence
  if (combatRead.data_confidence === 'LOW') {
    discardedReasons.push('Datos insuficientes para análisis fiable');
    decision = 'NO_TOCAR';
    primaryReason = 'Datos insuficientes para análisis fiable';
  }

  // Check CIE score
  if (combatRead.combat_score < THRESHOLDS.CIE_MIN_OBSERVAR) {
    discardedReasons.push(`CIE score bajo (${combatRead.combat_score}/120)`);
    if (decision !== 'NO_TOCAR') {
      decision = 'NO_TOCAR';
      primaryReason = `Combat Score insuficiente (${combatRead.combat_score}/120)`;
    }
  } else if (combatRead.combat_score >= THRESHOLDS.CIE_MIN_APOSTAR) {
    reasons.push(`CIE score sólido (${combatRead.combat_score}/120)`);
  }

  // Check market data
  if (!marketEval) {
    discardedReasons.push('Sin mercado disponible');
    if (decision !== 'NO_TOCAR') {
      decision = 'OBSERVAR';
      primaryReason = primaryReason || 'Sin mercado disponible para evaluar edge';
    }
  } else {
    const edge = marketEval.edge;
    
    if (edge === null || edge < THRESHOLDS.EDGE_MIN_OBSERVAR) {
      discardedReasons.push(`Edge insuficiente (${edge?.toFixed(1) ?? 'N/D'}%)`);
      if (decision !== 'NO_TOCAR') {
        decision = 'NO_TOCAR';
        primaryReason = primaryReason || `Edge negativo o insuficiente (${edge?.toFixed(1) ?? 'N/D'}%)`;
      }
    } else if (edge >= THRESHOLDS.EDGE_MIN_APOSTAR) {
      reasons.push(`Edge favorable (${edge.toFixed(1)}%)`);
    }

    if (marketEval.ev !== null && marketEval.ev >= THRESHOLDS.EV_MIN_APOSTAR) {
      reasons.push(`EV atractivo (${marketEval.ev.toFixed(1)}%)`);
    }

    if (marketEval.bookmaker_count < THRESHOLDS.MIN_BOOKMAKERS) {
      discardedReasons.push(`Pocas casas de apuestas (${marketEval.bookmaker_count})`);
    } else if (marketEval.pinnacle_included) {
      reasons.push('Pinnacle incluido en análisis');
    }
  }

  // Final decision
  if (decision !== 'NO_TOCAR' && discardedReasons.length === 0 && marketEval) {
    const passesAll = 
      combatRead.combat_score >= THRESHOLDS.CIE_MIN_APOSTAR &&
      marketEval.edge !== null && marketEval.edge >= THRESHOLDS.EDGE_MIN_APOSTAR &&
      marketEval.ev !== null && marketEval.ev >= THRESHOLDS.EV_MIN_APOSTAR &&
      marketEval.bookmaker_count >= THRESHOLDS.MIN_BOOKMAKERS &&
      combatRead.data_confidence !== 'LOW';

    if (passesAll) {
      decision = 'APOSTAR';
      primaryReason = `Edge confirmado (${marketEval.edge?.toFixed(1)}%) con fundamentos sólidos`;
    } else {
      decision = 'OBSERVAR';
      primaryReason = primaryReason || 'Criterios parcialmente cumplidos';
    }
  }

  if (!primaryReason) {
    if (decision === 'APOSTAR') {
      primaryReason = 'Todos los criterios cumplidos';
    } else if (decision === 'OBSERVAR') {
      primaryReason = 'Análisis pendiente de confirmación';
    } else {
      primaryReason = 'No cumple criterios mínimos';
    }
  }

  return {
    decision,
    reason: primaryReason,
    reasons,
    discardedReasons,
    marketTrapDetected: false,
    marketTrapType: null,
    marketTrapReason: null,
    edgePostMarket: marketEval?.edge ?? null,
    oddsVolatility: null,
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log("Starting system decisions generation...");

    // Get all combat reads
    const { data: combatReads, error: crError } = await supabase
      .from('combat_reads')
      .select('fight_id, combat_score, confidence, data_confidence, predicted_winner_name');

    if (crError) throw crError;
    console.log(`Found ${combatReads?.length || 0} combat reads`);

    // Get all market evaluations
    const { data: marketEvals, error: meError } = await supabase
      .from('market_evaluations')
      .select('fight_id, edge, ev, kelly, best_odds, bookmaker_count, pinnacle_included');

    if (meError) throw meError;
    console.log(`Found ${marketEvals?.length || 0} market evaluations`);

    // Create map of market evals
    const marketEvalMap = new Map<string, MarketEval>();
    marketEvals?.forEach(me => {
      marketEvalMap.set(me.fight_id, me);
    });

    // Calculate decisions
    const decisions: Array<{
      fight_id: string;
      decision: DecisionState;
      cie_score: number;
      edge_post_market: number | null;
      odds_volatility: number | null;
      market_trap_detected: boolean;
      market_trap_type: string | null;
      market_trap_reason: string | null;
      decision_reason: string;
      decision_reasons: string[];
      discarded_reasons: string[];
    }> = [];

    let apostarCount = 0;
    let observarCount = 0;
    let noTocarCount = 0;

    for (const cr of combatReads || []) {
      const marketEval = marketEvalMap.get(cr.fight_id) || null;
      const output = calculateDecision(cr, marketEval);

      decisions.push({
        fight_id: cr.fight_id,
        decision: output.decision,
        cie_score: cr.combat_score,
        edge_post_market: output.edgePostMarket,
        odds_volatility: output.oddsVolatility,
        market_trap_detected: output.marketTrapDetected,
        market_trap_type: output.marketTrapType,
        market_trap_reason: output.marketTrapReason,
        decision_reason: output.reason,
        decision_reasons: output.reasons,
        discarded_reasons: output.discardedReasons,
      });

      if (output.decision === 'APOSTAR') apostarCount++;
      else if (output.decision === 'OBSERVAR') observarCount++;
      else noTocarCount++;
    }

    console.log(`Decisions: APOSTAR=${apostarCount}, OBSERVAR=${observarCount}, NO_TOCAR=${noTocarCount}`);

    // Delete old decisions and insert new ones
    await supabase.from('system_decisions').delete().neq('id', '00000000-0000-0000-0000-000000000000');

    if (decisions.length > 0) {
      const { error: insertError } = await supabase
        .from('system_decisions')
        .insert(decisions);

      if (insertError) throw insertError;
    }

    // Check for defensive day
    const today = new Date().toISOString().split('T')[0];
    const validPicks = apostarCount;
    const totalEvents = decisions.length;
    const globalRiskScore = validPicks === 0 ? 100 : Math.max(0, 100 - (validPicks / totalEvents) * 100);

    const isDefensive = validPicks === 0 || globalRiskScore > 75;
    const defensiveReason = validPicks === 0 
      ? 'No hay picks con edge válido para hoy'
      : 'Riesgo global elevado - protección de bankroll activada';

    await supabase
      .from('defensive_days')
      .upsert({
        date: today,
        is_defensive: isDefensive,
        reason: isDefensive ? defensiveReason : null,
        valid_picks_count: validPicks,
        global_risk_score: globalRiskScore,
        activated_at: isDefensive ? new Date().toISOString() : null,
      }, {
        onConflict: 'date',
      });

    console.log(`Defensive day: ${isDefensive}, valid picks: ${validPicks}`);

    return new Response(
      JSON.stringify({
        success: true,
        decisionsGenerated: decisions.length,
        apostar: apostarCount,
        observar: observarCount,
        noTocar: noTocarCount,
        defensiveDay: isDefensive,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    console.error("Error generating system decisions:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
