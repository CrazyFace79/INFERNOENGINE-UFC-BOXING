import { createClient } from "npm:@supabase/supabase-js@2.49.1";

/**
 * SYSTEM DECISIONS ENGINE v4.0 — LAUNCH MODE
 * 
 * Three states: APOSTAR, OBSERVAR, NO_TOCAR
 * 
 * NORMAL profile (launch):
 * - EV ≥ 3%, Score ≥ 65, Odds ≥ 1.60, Max 3 picks/day
 * 
 * PRE-MARKET profile (admin only):
 * - EV ≥ 2%, Score ≥ 60, Max 1 pick
 */

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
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
  block_reason: string | null;
}

type DecisionState = 'APOSTAR' | 'OBSERVAR' | 'NO_TOCAR';

// NORMAL profile — LAUNCH MODE thresholds
const THRESHOLDS = {
  // APOSTAR requirements
  CIE_MIN_APOSTAR: 65,
  EDGE_MIN_APOSTAR: 3.0,
  EV_MIN_APOSTAR: 3.0,
  MIN_BOOKMAKERS: 2,
  MIN_COMBAT_SCORE: 1,
  MAX_PICKS_PER_DAY: 3,
  // OBSERVAR thresholds (between APOSTAR and NO_TOCAR)
  CIE_MIN_OBSERVAR: 55,
  EDGE_MIN_OBSERVAR: 1.0,
};

function americanToDecimal(odds: number): number {
  if (odds > 0) return (odds / 100) + 1;
  return (100 / Math.abs(odds)) + 1;
}

function calculateDecision(
  combatRead: CombatRead,
  marketEval: MarketEval | null
): {
  decision: DecisionState;
  reason: string;
  reasons: string[];
  discardedReasons: string[];
  missingFactors: string[];
} {
  const reasons: string[] = [];
  const discardedReasons: string[] = [];
  const missingFactors: string[] = [];

  // RULE 1: Insufficient data → NO_TOCAR
  if (combatRead.combat_score < THRESHOLDS.MIN_COMBAT_SCORE) {
    return {
      decision: 'NO_TOCAR',
      reason: 'Datos insuficientes para análisis fiable',
      reasons: [],
      discardedReasons: ['Datos insuficientes para ambos peleadores'],
      missingFactors: ['Score', 'Estadísticas de peleadores'],
    };
  }

  // RULE 2: LOW data confidence → NO_TOCAR
  if (combatRead.data_confidence === 'LOW') {
    return {
      decision: 'NO_TOCAR',
      reason: 'Datos insuficientes para análisis fiable',
      reasons: [],
      discardedReasons: ['Confianza de datos baja - estadísticas no verificadas'],
      missingFactors: ['Datos verificados de peleadores'],
    };
  }

  // RULE 3: No market data → NO_TOCAR with explanation
  if (!marketEval || marketEval.block_reason === 'NO_MARKET') {
    return {
      decision: 'NO_TOCAR',
      reason: 'Sin cuotas disponibles — esperando confirmación de mercado',
      reasons: [],
      discardedReasons: ['Sin mercado de apuestas disponible'],
      missingFactors: ['Cuotas de casas de apuestas'],
    };
  }

  // Check odds minimum (1.60 decimal = -167 american)
  if (marketEval.best_odds !== null) {
    const decimalOdds = americanToDecimal(marketEval.best_odds);
    if (decimalOdds < 1.60) {
      discardedReasons.push(`Cuota demasiado baja (${decimalOdds.toFixed(2)})`);
      missingFactors.push('Cuota ≥ 1.60');
    }
  }

  // RULE 4: Edge analysis
  const hasEdge = marketEval.edge !== null && marketEval.edge >= THRESHOLDS.EDGE_MIN_APOSTAR;
  const hasObservarEdge = marketEval.edge !== null && marketEval.edge >= THRESHOLDS.EDGE_MIN_OBSERVAR;
  
  if (marketEval.edge === null) {
    missingFactors.push('Edge (sin datos de mercado)');
  } else if (!hasEdge) {
    missingFactors.push(`Edge (actual: ${marketEval.edge.toFixed(1)}%, necesario: ≥${THRESHOLDS.EDGE_MIN_APOSTAR}%)`);
  }

  // RULE 5: EV analysis
  const hasEV = marketEval.ev !== null && marketEval.ev >= THRESHOLDS.EV_MIN_APOSTAR;
  if (marketEval.ev === null) {
    missingFactors.push('EV (sin datos)');
  } else if (!hasEV) {
    missingFactors.push(`EV (actual: ${marketEval.ev.toFixed(1)}%, necesario: ≥${THRESHOLDS.EV_MIN_APOSTAR}%)`);
  }

  // RULE 6: Bookmakers
  const hasBookmakers = marketEval.bookmaker_count >= THRESHOLDS.MIN_BOOKMAKERS;
  if (!hasBookmakers) {
    missingFactors.push(`Casas (actual: ${marketEval.bookmaker_count}, necesario: ≥${THRESHOLDS.MIN_BOOKMAKERS})`);
  }

  // RULE 7: CIE score
  const hasCIE = combatRead.combat_score >= THRESHOLDS.CIE_MIN_APOSTAR;
  const hasObservarCIE = combatRead.combat_score >= THRESHOLDS.CIE_MIN_OBSERVAR;

  if (!hasCIE) {
    missingFactors.push(`Score (actual: ${combatRead.combat_score}, necesario: ≥${THRESHOLDS.CIE_MIN_APOSTAR})`);
  }

  // Decision logic
  if (hasEdge && hasEV && hasBookmakers && hasCIE && discardedReasons.length === 0) {
    // ALL CRITERIA MET → APOSTAR
    reasons.push(`CIE score sólido (${combatRead.combat_score}/120)`);
    reasons.push(`Edge favorable (${marketEval.edge!.toFixed(1)}%)`);
    reasons.push(`EV atractivo (${marketEval.ev!.toFixed(1)}%)`);
    if (marketEval.pinnacle_included) reasons.push('Pinnacle incluido en análisis');

    return {
      decision: 'APOSTAR',
      reason: `Edge confirmado (${marketEval.edge!.toFixed(1)}%) con fundamentos sólidos`,
      reasons,
      discardedReasons: [],
      missingFactors: [],
    };
  }

  // OBSERVAR: has some promise but not all criteria
  if (hasObservarEdge && hasObservarCIE) {
    const observarReasons: string[] = [];
    if (!hasEdge) observarReasons.push(`Edge moderado (${marketEval.edge?.toFixed(1) ?? 'N/D'}%)`);
    if (!hasEV) observarReasons.push(`EV por debajo del umbral (${marketEval.ev?.toFixed(1) ?? 'N/D'}%)`);
    if (!hasBookmakers) observarReasons.push(`Pocas casas (${marketEval.bookmaker_count})`);
    if (!hasCIE) observarReasons.push(`Score moderado (${combatRead.combat_score}/120)`);
    if (discardedReasons.length > 0) observarReasons.push(...discardedReasons);

    return {
      decision: 'OBSERVAR',
      reason: `Potencial detectado — esperando confirmación de mercado`,
      reasons: [],
      discardedReasons: observarReasons,
      missingFactors,
    };
  }

  // NO_TOCAR: not enough signal
  if (!hasEdge) discardedReasons.push(`Edge insuficiente (${marketEval.edge?.toFixed(1) ?? 'N/D'}%)`);
  if (!hasEV) discardedReasons.push(`EV bajo (${marketEval.ev?.toFixed(1) ?? 'N/D'}%)`);
  if (!hasBookmakers) discardedReasons.push(`Pocas casas de apuestas (${marketEval.bookmaker_count})`);
  if (!hasCIE) discardedReasons.push(`Score insuficiente (${combatRead.combat_score}/120)`);

  return {
    decision: 'NO_TOCAR',
    reason: missingFactors.length > 0 
      ? `Sin edge suficiente — ${missingFactors[0]}` 
      : 'Sin edge suficiente (mercado aún eficiente)',
    reasons: [],
    discardedReasons,
    missingFactors,
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log('[DECISIONS v4.0 LAUNCH] Starting...');

    const { data: combatReads, error: crError } = await supabase
      .from('combat_reads')
      .select('fight_id, combat_score, confidence, data_confidence, predicted_winner_name');

    if (crError) throw crError;
    console.log(`[DECISIONS] Found ${combatReads?.length || 0} combat reads`);

    const { data: marketEvals, error: meError } = await supabase
      .from('market_evaluations')
      .select('fight_id, edge, ev, kelly, best_odds, bookmaker_count, pinnacle_included, block_reason');

    if (meError) throw meError;
    console.log(`[DECISIONS] Found ${marketEvals?.length || 0} market evaluations`);

    const marketEvalMap = new Map<string, MarketEval>();
    marketEvals?.forEach(me => marketEvalMap.set(me.fight_id, me));

    // Delete old decisions
    await supabase.from('system_decisions').delete().neq('id', '00000000-0000-0000-0000-000000000000');

    let apostarCount = 0;
    let observarCount = 0;
    let noTocarCount = 0;
    const decisions: any[] = [];

    for (const cr of combatReads || []) {
      const marketEval = marketEvalMap.get(cr.fight_id) || null;
      const output = calculateDecision(cr, marketEval);

      decisions.push({
        fight_id: cr.fight_id,
        decision: output.decision,
        cie_score: cr.combat_score,
        edge_post_market: marketEval?.edge ?? null,
        odds_volatility: null,
        market_trap_detected: false,
        market_trap_type: null,
        market_trap_reason: null,
        decision_reason: output.reason,
        decision_reasons: output.reasons,
        discarded_reasons: output.discardedReasons,
        algorithm_version: 'DECISION_v4.0_LAUNCH',
      });

      if (output.decision === 'APOSTAR') apostarCount++;
      else if (output.decision === 'OBSERVAR') observarCount++;
      else noTocarCount++;
    }

    // Enforce max picks per day
    if (apostarCount > THRESHOLDS.MAX_PICKS_PER_DAY) {
      console.log(`[DECISIONS] Capping picks: ${apostarCount} → ${THRESHOLDS.MAX_PICKS_PER_DAY}`);
      // Sort APOSTAR by edge descending, downgrade extras to OBSERVAR
      const apostarDecisions = decisions
        .filter(d => d.decision === 'APOSTAR')
        .sort((a, b) => (b.edge_post_market || 0) - (a.edge_post_market || 0));
      
      for (let i = THRESHOLDS.MAX_PICKS_PER_DAY; i < apostarDecisions.length; i++) {
        apostarDecisions[i].decision = 'OBSERVAR';
        apostarDecisions[i].decision_reason = 'Límite diario de picks alcanzado — pick en espera';
        apostarDecisions[i].decision_reasons = [];
        apostarDecisions[i].discarded_reasons = ['Máximo 3 picks/día alcanzado'];
        observarCount++;
        apostarCount--;
      }
    }

    console.log(`[DECISIONS] APOSTAR=${apostarCount}, OBSERVAR=${observarCount}, NO_TOCAR=${noTocarCount}`);

    if (decisions.length > 0) {
      const { error: insertError } = await supabase
        .from('system_decisions')
        .insert(decisions);
      if (insertError) throw insertError;
    }

    // Defensive day check
    const today = new Date().toISOString().split('T')[0];
    const isDefensive = apostarCount === 0;

    await supabase.from('defensive_days').upsert({
      date: today,
      is_defensive: isDefensive,
      reason: isDefensive 
        ? (observarCount > 0 
          ? 'Picks en observación — sin edge confirmado aún' 
          : 'No hay picks con edge válido para hoy')
        : null,
      valid_picks_count: apostarCount,
      global_risk_score: isDefensive ? 100 : Math.max(0, 100 - (apostarCount / Math.max(1, decisions.length)) * 100),
      activated_at: isDefensive ? new Date().toISOString() : null,
    }, { onConflict: 'date' });

    return new Response(JSON.stringify({
      success: true,
      decisionsGenerated: decisions.length,
      apostar: apostarCount,
      observar: observarCount,
      noTocar: noTocarCount,
      defensiveDay: isDefensive,
      version: 'DECISION_v4.0_LAUNCH',
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: unknown) {
    console.error('[DECISIONS] Error:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : String(error) 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});
