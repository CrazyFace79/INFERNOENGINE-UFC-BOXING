import { createClient } from "npm:@supabase/supabase-js@2.49.1";

/**
 * SYSTEM DECISIONS ENGINE v3.0 — STABILIZED
 * 
 * Only two states: APOSTAR or NO_TOCAR (displayed as "NO APOSTAR" in UI)
 * 
 * Rules:
 * - No odds → NO_TOCAR
 * - Fighter data LOW → NO_TOCAR
 * - Edge null → NO_TOCAR
 * - Combat score 0 (insufficient data) → NO_TOCAR
 * - High probability without edge → NO_TOCAR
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

// Only APOSTAR or NO_TOCAR — no ambiguous states
type DecisionState = 'APOSTAR' | 'NO_TOCAR';

const THRESHOLDS = {
  CIE_MIN_APOSTAR: 72,
  EDGE_MIN_APOSTAR: 5.0,
  EV_MIN_APOSTAR: 6.0,
  MIN_BOOKMAKERS: 3,
  MIN_COMBAT_SCORE: 1, // 0 means insufficient data
};

function calculateDecision(
  combatRead: CombatRead,
  marketEval: MarketEval | null
): {
  decision: DecisionState;
  reason: string;
  reasons: string[];
  discardedReasons: string[];
} {
  const reasons: string[] = [];
  const discardedReasons: string[] = [];

  // RULE 1: Insufficient data → NO_TOCAR
  if (combatRead.combat_score < THRESHOLDS.MIN_COMBAT_SCORE) {
    return {
      decision: 'NO_TOCAR',
      reason: 'Datos insuficientes para análisis fiable',
      reasons: [],
      discardedReasons: ['Datos insuficientes para ambos peleadores'],
    };
  }

  // RULE 2: LOW data confidence → NO_TOCAR
  if (combatRead.data_confidence === 'LOW') {
    return {
      decision: 'NO_TOCAR',
      reason: 'Datos insuficientes para análisis fiable',
      reasons: [],
      discardedReasons: ['Confianza de datos baja - estadísticas no verificadas'],
    };
  }

  // RULE 3: No market data → NO_TOCAR
  if (!marketEval || marketEval.block_reason === 'NO_MARKET') {
    return {
      decision: 'NO_TOCAR',
      reason: 'Sin cuotas disponibles',
      reasons: [],
      discardedReasons: ['Sin mercado de apuestas disponible'],
    };
  }

  // RULE 4: Edge null or insufficient → NO_TOCAR
  if (marketEval.edge === null || marketEval.edge < THRESHOLDS.EDGE_MIN_APOSTAR) {
    discardedReasons.push(`Edge insuficiente (${marketEval.edge?.toFixed(1) ?? 'N/D'}%)`);
    return {
      decision: 'NO_TOCAR',
      reason: `Edge insuficiente (${marketEval.edge?.toFixed(1) ?? 'N/D'}%)`,
      reasons: [],
      discardedReasons,
    };
  }

  // RULE 5: EV too low → NO_TOCAR
  if (marketEval.ev === null || marketEval.ev < THRESHOLDS.EV_MIN_APOSTAR) {
    discardedReasons.push(`EV bajo (${marketEval.ev?.toFixed(1) ?? 'N/D'}%)`);
    return {
      decision: 'NO_TOCAR',
      reason: `EV insuficiente (${marketEval.ev?.toFixed(1) ?? 'N/D'}%)`,
      reasons: [],
      discardedReasons,
    };
  }

  // RULE 6: Not enough bookmakers → NO_TOCAR
  if (marketEval.bookmaker_count < THRESHOLDS.MIN_BOOKMAKERS) {
    discardedReasons.push(`Pocas casas de apuestas (${marketEval.bookmaker_count})`);
    return {
      decision: 'NO_TOCAR',
      reason: `Pocas casas de apuestas (${marketEval.bookmaker_count})`,
      reasons: [],
      discardedReasons,
    };
  }

  // RULE 7: CIE score too low → NO_TOCAR
  if (combatRead.combat_score < THRESHOLDS.CIE_MIN_APOSTAR) {
    discardedReasons.push(`Combat Score insuficiente (${combatRead.combat_score}/120)`);
    return {
      decision: 'NO_TOCAR',
      reason: `Combat Score insuficiente (${combatRead.combat_score}/120)`,
      reasons: [],
      discardedReasons,
    };
  }

  // ALL CRITERIA MET → APOSTAR
  reasons.push(`CIE score sólido (${combatRead.combat_score}/120)`);
  reasons.push(`Edge favorable (${marketEval.edge.toFixed(1)}%)`);
  reasons.push(`EV atractivo (${marketEval.ev.toFixed(1)}%)`);
  if (marketEval.pinnacle_included) reasons.push('Pinnacle incluido en análisis');

  return {
    decision: 'APOSTAR',
    reason: `Edge confirmado (${marketEval.edge.toFixed(1)}%) con fundamentos sólidos`,
    reasons,
    discardedReasons: [],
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

    console.log('[DECISIONS v3.0] Starting...');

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
    let noApostarCount = 0;
    const decisions: any[] = [];

    for (const cr of combatReads || []) {
      const marketEval = marketEvalMap.get(cr.fight_id) || null;
      const output = calculateDecision(cr, marketEval);

      // Map NO_TOCAR to DB enum value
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
        algorithm_version: 'DECISION_v3.0_STABLE',
      });

      if (output.decision === 'APOSTAR') apostarCount++;
      else noApostarCount++;
    }

    console.log(`[DECISIONS] APOSTAR=${apostarCount}, NO_APOSTAR=${noApostarCount}`);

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
      reason: isDefensive ? 'No hay picks con edge válido para hoy' : null,
      valid_picks_count: apostarCount,
      global_risk_score: isDefensive ? 100 : Math.max(0, 100 - (apostarCount / Math.max(1, decisions.length)) * 100),
      activated_at: isDefensive ? new Date().toISOString() : null,
    }, { onConflict: 'date' });

    return new Response(JSON.stringify({
      success: true,
      decisionsGenerated: decisions.length,
      apostar: apostarCount,
      noApostar: noApostarCount,
      defensiveDay: isDefensive,
      version: 'DECISION_v3.0_STABLE',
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
