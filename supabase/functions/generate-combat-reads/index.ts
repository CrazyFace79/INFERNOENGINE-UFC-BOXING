import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface Fighter {
  id: string;
  name: string;
  nickname?: string;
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

// ===============================================
// CIE Factor Calculations - PURE COMBAT ANALYSIS
// NO ODDS, NO EV, NO MARKET DATA
// ===============================================

function calculateMomentum(fighter: Fighter): number {
  const streak = fighter.streak || 0;
  if (streak >= 5) return 20;
  if (streak >= 3) return 15;
  if (streak >= 1) return 10;
  if (streak === 0) return 5;
  if (streak >= -2) return 0;
  return -5; // Losing streak
}

function calculateVictoryMethod(fighter: Fighter): number {
  const totalWins = fighter.wins_total || 0;
  if (totalWins === 0) return 5; // No wins = low score
  
  const koRate = (fighter.wins_ko || 0) / totalWins;
  const subRate = (fighter.wins_sub || 0) / totalWins;
  const finishRate = koRate + subRate;
  
  if (finishRate >= 0.7) return 20; // Elite finisher
  if (finishRate >= 0.5) return 15; // Good finisher
  if (finishRate >= 0.3) return 10; // Mixed
  return 5; // Decision fighter
}

function calculateLossMethod(fighter: Fighter): number {
  const totalLosses = fighter.losses_total || 0;
  if (totalLosses === 0) return 20; // Never lost = max score
  
  const koLossRate = (fighter.losses_ko || 0) / totalLosses;
  const subLossRate = (fighter.losses_sub || 0) / totalLosses;
  
  // Getting KO'd is worse than being submitted
  if (koLossRate >= 0.5) return 0; // Chin issues
  if (subLossRate >= 0.5) return 5; // Grappling defense issues
  if (koLossRate + subLossRate >= 0.5) return 5; // Gets finished often
  return 15; // Loses by decision = more durable
}

function calculateDurability(fighter: Fighter): number {
  const totalFights = (fighter.wins_total || 0) + (fighter.losses_total || 0);
  if (totalFights === 0) return 10; // No data = average
  
  const timesFinished = (fighter.losses_ko || 0) + (fighter.losses_sub || 0);
  const finishedRate = timesFinished / totalFights;
  
  if (finishedRate === 0) return 20; // Never been finished
  if (finishedRate <= 0.1) return 15; // Very durable
  if (finishedRate <= 0.25) return 10; // Average
  if (finishedRate <= 0.4) return 5; // Gets finished sometimes
  return 0; // Glass cannon
}

function calculateStyleMatchup(fighter: Fighter, opponent: Fighter): number {
  // How well does fighter's style match against opponent's weaknesses?
  const totalWins = Math.max(fighter.wins_total || 1, 1);
  const fKoRate = (fighter.wins_ko || 0) / totalWins;
  const fSubRate = (fighter.wins_sub || 0) / totalWins;
  
  const oppLosses = Math.max(opponent.losses_total || 1, 1);
  const oKoVuln = (opponent.losses_ko || 0) / oppLosses;
  const oSubVuln = (opponent.losses_sub || 0) / oppLosses;
  
  let score = 10; // Base
  
  // Striker vs chin-weak opponent
  if (fKoRate >= 0.4 && oKoVuln >= 0.3) score += 5;
  
  // Grappler vs sub-weak opponent
  if (fSubRate >= 0.3 && oSubVuln >= 0.3) score += 5;
  
  // Fighter finishes people and opponent gets finished
  if ((fKoRate + fSubRate) >= 0.5 && (oKoVuln + oSubVuln) >= 0.4) score += 2;
  
  return Math.min(score, 20);
}

function calculateAgeWear(fighter: Fighter): number {
  const age = fighter.age || 30; // Default to prime age if unknown
  const totalFights = (fighter.wins_total || 0) + (fighter.losses_total || 0);
  
  let score = 15; // Base
  
  // Age penalties
  if (age >= 40) score -= 8;
  else if (age >= 38) score -= 5;
  else if (age >= 35) score -= 2;
  else if (age <= 24) score += 2; // Young and hungry
  
  // Fight wear penalties (mileage)
  if (totalFights >= 45) score -= 5;
  else if (totalFights >= 35) score -= 3;
  else if (totalFights >= 25) score -= 1;
  
  return Math.max(Math.min(score, 20), 0);
}

function generateStrengths(fighter: Fighter): string[] {
  const strengths: string[] = [];
  const totalWins = Math.max(fighter.wins_total || 1, 1);
  const totalLosses = Math.max(fighter.losses_total || 1, 1);
  
  // Streak-based
  if (fighter.streak >= 5) {
    strengths.push(`🔥 Racha imparable: ${fighter.streak} victorias`);
  } else if (fighter.streak >= 3) {
    strengths.push(`${fighter.streak} victorias consecutivas`);
  }
  
  // KO power
  const koRate = (fighter.wins_ko || 0) / totalWins;
  if (koRate >= 0.6) {
    strengths.push(`💪 Poder de KO elite (${Math.round(koRate * 100)}%)`);
  } else if (koRate >= 0.4) {
    strengths.push(`Buen poder de KO (${Math.round(koRate * 100)}%)`);
  }
  
  // Submission threat
  const subRate = (fighter.wins_sub || 0) / totalWins;
  if (subRate >= 0.5) {
    strengths.push(`🥋 Especialista en sumisiones (${Math.round(subRate * 100)}%)`);
  } else if (subRate >= 0.3) {
    strengths.push(`Amenaza de sumisión`);
  }
  
  // Durability
  if (fighter.losses_ko === 0 && fighter.losses_total >= 3) {
    strengths.push(`🛡️ Nunca noqueado`);
  }
  if (fighter.losses_sub === 0 && fighter.losses_total >= 3) {
    strengths.push(`Nunca sometido`);
  }
  
  // Undefeated
  if (fighter.losses_total === 0 && fighter.wins_total >= 3) {
    strengths.push(`⭐ Invicto (${fighter.wins_total}-0)`);
  }
  
  // Decision machine
  const decRate = (fighter.wins_dec || 0) / totalWins;
  if (decRate >= 0.6 && fighter.wins_total >= 5) {
    strengths.push(`Domina a distancia`);
  }
  
  // Activity
  if (fighter.wins_total >= 15) {
    strengths.push(`Experiencia UFC (${fighter.wins_total + fighter.losses_total} peleas)`);
  }
  
  return strengths.length > 0 ? strengths : ['Datos insuficientes para análisis'];
}

function generateWeaknesses(fighter: Fighter): string[] {
  const weaknesses: string[] = [];
  const totalLosses = fighter.losses_total || 0;
  
  // Losing streak
  if (fighter.streak <= -3) {
    weaknesses.push(`📉 En crisis: ${Math.abs(fighter.streak)} derrotas seguidas`);
  } else if (fighter.streak <= -2) {
    weaknesses.push(`${Math.abs(fighter.streak)} derrotas consecutivas`);
  }
  
  // Chin issues
  if (totalLosses > 0) {
    const koLossRate = (fighter.losses_ko || 0) / totalLosses;
    if (koLossRate >= 0.6) {
      weaknesses.push(`⚠️ Mentón cuestionable (${Math.round(koLossRate * 100)}% KO)`);
    } else if (koLossRate >= 0.4) {
      weaknesses.push(`Vulnerable al KO`);
    }
    
    const subLossRate = (fighter.losses_sub || 0) / totalLosses;
    if (subLossRate >= 0.5) {
      weaknesses.push(`Defensa de suelo débil`);
    }
  }
  
  // Age concerns
  if ((fighter.age || 0) >= 38) {
    weaknesses.push(`⏳ Factor edad: ${fighter.age} años`);
  }
  
  // High mileage
  const totalFights = (fighter.wins_total || 0) + (fighter.losses_total || 0);
  if (totalFights >= 40) {
    weaknesses.push(`Alto kilometraje (${totalFights} peleas)`);
  }
  
  // Gets finished a lot
  const timesFinished = (fighter.losses_ko || 0) + (fighter.losses_sub || 0);
  if (totalLosses > 0 && timesFinished / totalLosses >= 0.7 && totalLosses >= 3) {
    weaknesses.push(`Termina noqueado/sometido frecuentemente`);
  }
  
  return weaknesses.length > 0 ? weaknesses : ['Sin debilidades claras identificadas'];
}

function predictLikelyFinish(winner: Fighter, loser: Fighter): string {
  const wTotalWins = Math.max(winner.wins_total || 1, 1);
  const lTotalLosses = Math.max(loser.losses_total || 1, 1);
  
  const winnerKoRate = (winner.wins_ko || 0) / wTotalWins;
  const winnerSubRate = (winner.wins_sub || 0) / wTotalWins;
  const winnerDecRate = (winner.wins_dec || 0) / wTotalWins;
  
  const loserKoVuln = (loser.losses_ko || 0) / lTotalLosses;
  const loserSubVuln = (loser.losses_sub || 0) / lTotalLosses;
  
  // High confidence KO prediction
  if (winnerKoRate >= 0.5 && loserKoVuln >= 0.4) {
    return 'KO/TKO R1-R2';
  }
  if (winnerKoRate >= 0.4 && loserKoVuln >= 0.3) {
    return 'KO/TKO R2-R3';
  }
  
  // High confidence submission
  if (winnerSubRate >= 0.4 && loserSubVuln >= 0.4) {
    return 'Sumisión R1-R2';
  }
  if (winnerSubRate >= 0.3 && loserSubVuln >= 0.3) {
    return 'Sumisión';
  }
  
  // General finish potential
  if (winnerKoRate >= 0.4) return 'KO/TKO';
  if (winnerSubRate >= 0.3) return 'Sumisión tardía';
  
  // Decision fighter
  if (winnerDecRate >= 0.5) return 'Decisión Unánime';
  if (winnerDecRate >= 0.3) return 'Decisión';
  
  return 'Decisión o finalización tardía';
}

function generateReasoning(
  winner: Fighter, 
  loser: Fighter, 
  wFactors: CombatScoreFactors, 
  lFactors: CombatScoreFactors,
  scoreDiff: number
): string[] {
  const reasons: string[] = [];
  
  // Momentum advantage
  if (wFactors.momentum > lFactors.momentum + 5) {
    if (winner.streak >= 3) {
      reasons.push(`${winner.name} viene de ${winner.streak} victorias consecutivas`);
    } else {
      reasons.push(`Mejor momento competitivo que ${loser.name}`);
    }
  }
  
  // Victory method advantage
  if (wFactors.victoryMethod > lFactors.victoryMethod + 5) {
    reasons.push(`Mayor capacidad de finalización`);
  }
  
  // Durability advantage
  if (wFactors.durability > lFactors.durability + 5) {
    reasons.push(`Mentón más sólido y mejor recuperación`);
  }
  
  // Style matchup
  if (wFactors.styleMatchup >= 15) {
    reasons.push(`El estilo de ${winner.name} explota las debilidades del rival`);
  }
  
  // Age/wear advantage
  if (wFactors.ageWear > lFactors.ageWear + 5) {
    if ((loser.age || 0) >= 36) {
      reasons.push(`Ventaja física significativa (rival tiene ${loser.age} años)`);
    } else {
      reasons.push(`Menos desgaste acumulado`);
    }
  }
  
  // Close fight warning
  if (scoreDiff < 10) {
    reasons.push(`⚠️ Combate muy parejo - margen de error alto`);
  }
  
  // Dominant prediction
  if (scoreDiff >= 25) {
    reasons.push(`Favoritismo claro basado en estadísticas`);
  }
  
  return reasons.length > 0 
    ? reasons 
    : ['Análisis basado en métricas disponibles - requiere verificación manual'];
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Parse request body for sport filter
    let sport = 'ufc';
    try {
      const body = await req.json();
      if (body?.sport) sport = body.sport;
    } catch { /* no body */ }

    // First, DELETE existing combat reads to regenerate with fresh data
    const { error: deleteError } = await supabase
      .from('combat_reads')
      .delete()
      .not('id', 'is', null); // Delete all

    if (deleteError) {
      console.log('Warning: Could not clear existing combat reads:', deleteError);
    }

    // Get all scheduled fights
    const { data: fights, error: fightsError } = await supabase
      .from('fights')
      .select(`
        id,
        fighter1_id,
        fighter2_id,
        fighter1_name,
        fighter2_name,
        event:events!fights_event_id_fkey(sport),
        fighter1:fighters!fights_fighter1_id_fkey(*),
        fighter2:fighters!fights_fighter2_id_fkey(*)
      `)
      .eq('status', 'scheduled')
      .not('fighter1_id', 'is', null)
      .not('fighter2_id', 'is', null);

    if (fightsError) throw fightsError;

    // Filter by sport
    const sportFiltered = (fights || []).filter(f => {
      const event = Array.isArray(f.event) ? f.event[0] : f.event;
      return event?.sport === sport;
    });

    console.log(`Processing ${sportFiltered.length} ${sport} fights for CIE analysis`);

    let generated = 0;
    
    for (const fight of sportFiltered) {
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

      const maxScore = 120; // 6 factors * 20 max each
      const winner = f1Total >= f2Total ? f1 : f2;
      const loser = f1Total >= f2Total ? f2 : f1;
      const winnerFactors = f1Total >= f2Total ? f1Factors : f2Factors;
      const loserFactors = f1Total >= f2Total ? f2Factors : f1Factors;

      const scoreDiff = Math.abs(f1Total - f2Total);
      
      // Combat score: 50 = dead even, 100 = total domination
      const combatScore = 50 + (scoreDiff / maxScore) * 50;
      
      // Confidence based on score difference AND data quality
      const dataQuality = (f1.data_confidence === 'HIGH' && f2.data_confidence === 'HIGH') ? 1 
        : (f1.data_confidence !== 'LOW' && f2.data_confidence !== 'LOW') ? 0.7 
        : 0.3;
      const rawConfidence = Math.min(scoreDiff * 3, 100);
      const confidence = rawConfidence * dataQuality;

      // Determine data confidence
      const bothHigh = f1.data_confidence === 'HIGH' && f2.data_confidence === 'HIGH';
      const anyHigh = f1.data_confidence === 'HIGH' || f2.data_confidence === 'HIGH';
      const dataConfidence = bothHigh ? 'HIGH' : anyHigh ? 'MEDIUM' : 'LOW';

      const { error: insertError } = await supabase
        .from('combat_reads')
        .insert({
          fight_id: fight.id,
          fighter1_id: f1.id,
          fighter2_id: f2.id,
          predicted_winner_id: winner.id,
          predicted_winner_name: winner.name,
          combat_score: Math.round(combatScore * 100) / 100,
          confidence: Math.round(confidence * 100) / 100,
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
          
          reasoning: generateReasoning(winner, loser, winnerFactors, loserFactors, scoreDiff),
          f1_strengths: generateStrengths(f1),
          f1_weaknesses: generateWeaknesses(f1),
          f2_strengths: generateStrengths(f2),
          f2_weaknesses: generateWeaknesses(f2),
          
          algorithm_version: 'CIE_v2.0',
          data_confidence: dataConfidence,
        });

      if (insertError) {
        console.error('Insert error:', insertError);
      } else {
        generated++;
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `🧠 CIE v2.0: Generated ${generated} combat analyses for ${sport}`,
        timestamp: new Date().toISOString(),
        generated,
        total: sportFiltered.length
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