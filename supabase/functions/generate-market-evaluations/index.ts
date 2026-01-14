import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const MARKET_THRESHOLDS = {
  MIN_COMBAT_SCORE: 60,
  MIN_EV: 6,
  MIN_KELLY: 1.25,
  MIN_BOOKMAKERS: 3,
  KILL_SHOT_COMBAT_SCORE: 75,
  KILL_SHOT_EV: 8,
};

function americanToDecimal(odds: number): number {
  if (odds > 0) return (odds / 100) + 1;
  return (100 / Math.abs(odds)) + 1;
}

function calculateImpliedProbability(decimalOdds: number): number {
  return (1 / decimalOdds) * 100;
}

function calculateEV(ourProbability: number, decimalOdds: number): number {
  const winAmount = decimalOdds - 1;
  const ev = (ourProbability / 100) * winAmount - (1 - ourProbability / 100);
  return ev * 100;
}

function calculateKelly(probability: number, decimalOdds: number): number {
  const q = 1 - probability / 100;
  const b = decimalOdds - 1;
  const kelly = ((probability / 100) * b - q) / b;
  return kelly * 100;
}

function calculateEdge(ourProbability: number, impliedProbability: number): number {
  return ourProbability - impliedProbability;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get combat reads that don't have market evaluations yet
    const { data: combatReads, error: readsError } = await supabase
      .from('combat_reads')
      .select(`
        *,
        fight:fights!combat_reads_fight_id_fkey(
          id,
          fighter1_name,
          fighter2_name,
          fighter1_id,
          fighter2_id
        )
      `);

    if (readsError) throw readsError;

    let generated = 0;

    for (const read of combatReads || []) {
      // Check if already has evaluation
      const { data: existing } = await supabase
        .from('market_evaluations')
        .select('id')
        .eq('combat_read_id', read.id)
        .single();

      if (existing) continue;

      // Get odds for this fight
      const { data: oddsData } = await supabase
        .from('odds')
        .select('*')
        .eq('fight_id', read.fight_id);

      if (!oddsData || oddsData.length === 0) {
        // No market available - still create evaluation showing no market
        await supabase
          .from('market_evaluations')
          .insert({
            combat_read_id: read.id,
            fight_id: read.fight_id,
            pick_type: 'COMBAT_READ',
            bet_allowed: false,
            block_reason: 'NO_MARKET',
            bookmaker_count: 0,
            pinnacle_included: false,
          });
        generated++;
        continue;
      }

      // Determine which fighter is our pick
      const isF1Winner = read.predicted_winner_id === read.fighter1_id;
      
      // Find best odds for our pick
      let bestOdds = -9999;
      let bestBookmaker = '';
      
      for (const odds of oddsData) {
        const pickOdds = isF1Winner ? odds.fighter1_odds : odds.fighter2_odds;
        if (pickOdds > bestOdds) {
          bestOdds = pickOdds;
          bestBookmaker = odds.bookmaker;
        }
      }

      const bookmakerCount = oddsData.length;
      const pinnacleIncluded = oddsData.some(o => o.is_pinnacle);

      // Calculate market metrics
      const decimalOdds = americanToDecimal(bestOdds);
      const impliedProbability = calculateImpliedProbability(decimalOdds);
      const ourProbability = read.combat_score;
      
      const ev = calculateEV(ourProbability, decimalOdds);
      const kelly = calculateKelly(ourProbability, decimalOdds);
      const edge = calculateEdge(ourProbability, impliedProbability);

      // Determine pick type and bet allowed
      let pickType = 'COMBAT_READ';
      let betAllowed = false;
      let blockReason = '';

      if (read.combat_score < MARKET_THRESHOLDS.MIN_COMBAT_SCORE) {
        pickType = 'SKIP';
        blockReason = 'COMBAT_SCORE_TOO_LOW';
      } else if (bookmakerCount < MARKET_THRESHOLDS.MIN_BOOKMAKERS) {
        pickType = 'COMBAT_READ';
        blockReason = 'INSUFFICIENT_BOOKMAKERS';
      } else if (ev < MARKET_THRESHOLDS.MIN_EV) {
        pickType = 'COMBAT_READ';
        blockReason = 'EV_TOO_LOW';
      } else if (kelly < MARKET_THRESHOLDS.MIN_KELLY) {
        pickType = 'COMBAT_READ';
        blockReason = 'KELLY_TOO_LOW';
      } else if (
        read.combat_score >= MARKET_THRESHOLDS.KILL_SHOT_COMBAT_SCORE &&
        ev >= MARKET_THRESHOLDS.KILL_SHOT_EV &&
        pinnacleIncluded
      ) {
        pickType = 'KILL_SHOT';
        betAllowed = true;
      } else {
        pickType = 'VALUE_PLAY';
        betAllowed = true;
      }

      await supabase
        .from('market_evaluations')
        .insert({
          combat_read_id: read.id,
          fight_id: read.fight_id,
          our_probability: ourProbability,
          implied_probability: impliedProbability,
          best_odds: bestOdds,
          bookmaker: bestBookmaker,
          ev: ev,
          kelly: kelly,
          edge: edge,
          pick_type: pickType,
          bet_allowed: betAllowed,
          block_reason: blockReason || null,
          bookmaker_count: bookmakerCount,
          pinnacle_included: pinnacleIncluded,
        });

      generated++;
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `💰 Generated ${generated} market evaluations`,
        timestamp: new Date().toISOString()
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('Market evaluation error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : String(error)
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
