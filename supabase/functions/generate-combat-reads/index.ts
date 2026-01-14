import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface Fighter {
  id: string;
  name: string;
  wins_total: number;
  wins_ko: number;
  wins_sub: number;
  wins_dec: number;
  losses_total: number;
  losses_ko: number;
  losses_sub: number;
  losses_dec: number;
  streak: number;
  age: number | null;
  stance: string | null;
  data_confidence: string;
}

interface CombatScoreFactors {
  momentum: number;
  victoryMethod: number;
  lossMethod: number;
  durability: number;
  styleMatchup: number;
  ageWear: number;
}

// CIE Factor Calculations
function calculateMomentum(fighter: Fighter): number {
  const streak = fighter.streak || 0;
  if (streak >= 5) return 20;
  if (streak >= 3) return 15;
  if (streak >= 1) return 10;
  if (streak === 0) return 5;
  if (streak >= -2) return 0;
  return -5;
}

function calculateVictoryMethod(fighter: Fighter): number {
  const totalWins = fighter.wins_total || 1;
  const koRate = (fighter.wins_ko || 0) / totalWins;
  const subRate = (fighter.wins_sub || 0) / totalWins;
  const finishRate = koRate + subRate;
  
  if (finishRate >= 0.7) return 20;
  if (finishRate >= 0.5) return 15;
  if (finishRate >= 0.3) return 10;
  return 5;
}

function calculateLossMethod(fighter: Fighter): number {
  const totalLosses = fighter.losses_total || 0;
  if (totalLosses === 0) return 20;
  
  const koLossRate = (fighter.losses_ko || 0) / totalLosses;
  const subLossRate = (fighter.losses_sub || 0) / totalLosses;
  
  if (koLossRate >= 0.5) return 0;
  if (subLossRate >= 0.5) return 5;
  if (koLossRate + subLossRate >= 0.5) return 5;
  return 15;
}

function calculateDurability(fighter: Fighter): number {
  const totalFights = (fighter.wins_total || 0) + (fighter.losses_total || 0);
  if (totalFights === 0) return 10;
  
  const finishedRate = ((fighter.losses_ko || 0) + (fighter.losses_sub || 0)) / totalFights;
  
  if (finishedRate === 0) return 20;
  if (finishedRate <= 0.1) return 15;
  if (finishedRate <= 0.25) return 10;
  return 5;
}

function calculateStyleMatchup(fighter: Fighter, opponent: Fighter): number {
  const fKoRate = (fighter.wins_ko || 0) / Math.max(fighter.wins_total || 1, 1);
  const fSubRate = (fighter.wins_sub || 0) / Math.max(fighter.wins_total || 1, 1);
  
  const oKoLossRate = (opponent.losses_ko || 0) / Math.max(opponent.losses_total || 1, 1);
  const oSubLossRate = (opponent.losses_sub || 0) / Math.max(opponent.losses_total || 1, 1);
  
  let score = 10;
  if (fKoRate >= 0.5 && oKoLossRate >= 0.3) score += 5;
  if (fSubRate >= 0.5 && oSubLossRate >= 0.3) score += 5;
  
  return Math.min(score, 20);
}

function calculateAgeWear(fighter: Fighter): number {
  const age = fighter.age || 30;
  const totalFights = (fighter.wins_total || 0) + (fighter.losses_total || 0);
  
  let score = 15;
  if (age >= 38) score -= 5;
  else if (age >= 35) score -= 2;
  
  if (totalFights >= 40) score -= 5;
  else if (totalFights >= 30) score -= 2;
  
  return Math.max(score, 0);
}

function generateStrengths(fighter: Fighter): string[] {
  const strengths: string[] = [];
  
  if (fighter.streak >= 3) strengths.push(`${fighter.streak} victorias consecutivas`);
  if (fighter.wins_ko / Math.max(fighter.wins_total, 1) >= 0.5) strengths.push(`Alta tasa de KO (${Math.round(fighter.wins_ko / Math.max(fighter.wins_total, 1) * 100)}%)`);
  if (fighter.wins_sub / Math.max(fighter.wins_total, 1) >= 0.4) strengths.push(`Especialista en sumisiones`);
  if (fighter.losses_ko === 0 && fighter.losses_total > 0) strengths.push(`Nunca noqueado`);
  if (fighter.losses_total === 0) strengths.push(`Invicto`);
  
  return strengths.length > 0 ? strengths : ['Sin datos suficientes'];
}

function generateWeaknesses(fighter: Fighter): string[] {
  const weaknesses: string[] = [];
  
  if (fighter.streak <= -2) weaknesses.push(`${Math.abs(fighter.streak)} derrotas consecutivas`);
  if (fighter.losses_ko / Math.max(fighter.losses_total, 1) >= 0.5) weaknesses.push(`Vulnerable al KO`);
  if (fighter.losses_sub / Math.max(fighter.losses_total, 1) >= 0.5) weaknesses.push(`Vulnerable a sumisiones`);
  if ((fighter.age || 0) >= 37) weaknesses.push(`Factor edad (${fighter.age} años)`);
  
  return weaknesses.length > 0 ? weaknesses : ['Sin debilidades claras detectadas'];
}

function predictLikelyFinish(winner: Fighter, loser: Fighter): string {
  const koRate = (winner.wins_ko || 0) / Math.max(winner.wins_total || 1, 1);
  const subRate = (winner.wins_sub || 0) / Math.max(winner.wins_total || 1, 1);
  const decRate = (winner.wins_dec || 0) / Math.max(winner.wins_total || 1, 1);
  
  const loserKoVuln = (loser.losses_ko || 0) / Math.max(loser.losses_total || 1, 1);
  const loserSubVuln = (loser.losses_sub || 0) / Math.max(loser.losses_total || 1, 1);
  
  if (koRate >= 0.5 && loserKoVuln >= 0.3) return 'KO/TKO R2-R3';
  if (subRate >= 0.4 && loserSubVuln >= 0.3) return 'Sumisión R1-R2';
  if (koRate >= 0.4) return 'KO/TKO';
  if (subRate >= 0.3) return 'Sumisión';
  if (decRate >= 0.5) return 'Decisión Unánime';
  
  return 'Decisión';
}

function generateReasoning(winner: Fighter, loser: Fighter, wFactors: CombatScoreFactors, lFactors: CombatScoreFactors): string[] {
  const reasons: string[] = [];
  
  if (wFactors.momentum > lFactors.momentum + 5) {
    reasons.push(`${winner.name} tiene mejor momentum reciente`);
  }
  if (wFactors.victoryMethod > lFactors.victoryMethod) {
    reasons.push(`Mayor capacidad de finalización`);
  }
  if (wFactors.durability > lFactors.durability + 5) {
    reasons.push(`Mejor durabilidad en combate`);
  }
  if (wFactors.styleMatchup >= 15) {
    reasons.push(`Ventaja de estilo contra oponente`);
  }
  
  return reasons.length > 0 ? reasons : ['Análisis basado en datos disponibles'];
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get all scheduled fights without combat reads
    const { data: fights, error: fightsError } = await supabase
      .from('fights')
      .select(`
        id,
        fighter1_id,
        fighter2_id,
        fighter1_name,
        fighter2_name,
        fighter1:fighters!fights_fighter1_id_fkey(*),
        fighter2:fighters!fights_fighter2_id_fkey(*)
      `)
      .eq('status', 'scheduled')
      .not('fighter1_id', 'is', null)
      .not('fighter2_id', 'is', null);

    if (fightsError) throw fightsError;

    console.log(`Processing ${fights?.length || 0} fights for CIE analysis`);

    let generated = 0;
    
    for (const fight of fights || []) {
      // Check if combat read already exists
      const { data: existing } = await supabase
        .from('combat_reads')
        .select('id')
        .eq('fight_id', fight.id)
        .single();

      if (existing) continue;

      const f1 = (Array.isArray(fight.fighter1) ? fight.fighter1[0] : fight.fighter1) as Fighter;
      const f2 = (Array.isArray(fight.fighter2) ? fight.fighter2[0] : fight.fighter2) as Fighter;

      if (!f1 || !f2) continue;

      // Calculate CIE factors for both fighters
      const f1Factors: CombatScoreFactors = {
        momentum: calculateMomentum(f1),
        victoryMethod: calculateVictoryMethod(f1),
        lossMethod: calculateLossMethod(f1),
        durability: calculateDurability(f1),
        styleMatchup: calculateStyleMatchup(f1, f2),
        ageWear: calculateAgeWear(f1),
      };

      const f2Factors: CombatScoreFactors = {
        momentum: calculateMomentum(f2),
        victoryMethod: calculateVictoryMethod(f2),
        lossMethod: calculateLossMethod(f2),
        durability: calculateDurability(f2),
        styleMatchup: calculateStyleMatchup(f2, f1),
        ageWear: calculateAgeWear(f2),
      };

      const f1Total = Object.values(f1Factors).reduce((a, b) => a + b, 0);
      const f2Total = Object.values(f2Factors).reduce((a, b) => a + b, 0);

      const maxScore = 120;
      const winner = f1Total >= f2Total ? f1 : f2;
      const loser = f1Total >= f2Total ? f2 : f1;
      const winnerFactors = f1Total >= f2Total ? f1Factors : f2Factors;
      const loserFactors = f1Total >= f2Total ? f2Factors : f1Factors;

      const scoreDiff = Math.abs(f1Total - f2Total);
      const combatScore = 50 + (scoreDiff / maxScore) * 50;
      const confidence = Math.min(scoreDiff * 2, 100);

      // Determine data confidence
      const hasGoodData = f1.data_confidence !== 'LOW' || f2.data_confidence !== 'LOW';
      const dataConfidence = hasGoodData ? 'MEDIUM' : 'LOW';

      const { error: insertError } = await supabase
        .from('combat_reads')
        .insert({
          fight_id: fight.id,
          fighter1_id: f1.id,
          fighter2_id: f2.id,
          predicted_winner_id: winner.id,
          predicted_winner_name: winner.name,
          combat_score: combatScore,
          confidence: confidence,
          likely_finish: predictLikelyFinish(winner, loser),
          
          f1_momentum: f1Factors.momentum,
          f1_victory_method: f1Factors.victoryMethod,
          f1_loss_method: f1Factors.lossMethod,
          f1_durability: f1Factors.durability,
          f1_style_matchup: f1Factors.styleMatchup,
          f1_age_wear: f1Factors.ageWear,
          f1_total_score: f1Total,
          
          f2_momentum: f2Factors.momentum,
          f2_victory_method: f2Factors.victoryMethod,
          f2_loss_method: f2Factors.lossMethod,
          f2_durability: f2Factors.durability,
          f2_style_matchup: f2Factors.styleMatchup,
          f2_age_wear: f2Factors.ageWear,
          f2_total_score: f2Total,
          
          reasoning: generateReasoning(winner, loser, winnerFactors, loserFactors),
          f1_strengths: generateStrengths(f1),
          f1_weaknesses: generateWeaknesses(f1),
          f2_strengths: generateStrengths(f2),
          f2_weaknesses: generateWeaknesses(f2),
          
          algorithm_version: 'CIE_v1.0',
          data_confidence: dataConfidence,
        });

      if (!insertError) generated++;
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `🧠 Generated ${generated} combat reads`,
        timestamp: new Date().toISOString()
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('CIE generation error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : String(error)
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
