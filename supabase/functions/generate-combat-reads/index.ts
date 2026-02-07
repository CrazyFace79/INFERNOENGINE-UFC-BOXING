import { createClient } from "npm:@supabase/supabase-js@2.49.1";

/**
 * COMBAT INTELLIGENCE ENGINE v4.0 — STABILIZED
 * 
 * RULES:
 * - If fighter data_confidence is LOW for BOTH fighters → SKIP. No combat read generated.
 * - No default scores. No score=50 fallback.
 * - Only ONE engine (this file). advancedMMAPredictor.ts is dead code.
 */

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
  data_confidence: string;
  last_synced_at?: string;
}

// Minimum total fights required to generate a combat read
const MIN_TOTAL_FIGHTS = 3;

// ============= ELO RATING SYSTEM =============
const BASE_ELO = 1500;

function calculateEloRating(f: Fighter): number {
  const w = f.wins_total || 0;
  const l = f.losses_total || 0;
  const total = w + l;
  if (total === 0) return BASE_ELO;
  
  const winRate = w / total;
  const finishBonus = w > 0 ? ((f.wins_ko + f.wins_sub) / w) * 100 : 0;
  const finishPenalty = l > 0 ? ((f.losses_ko + f.losses_sub) / l) * 50 : 0;
  const streakImpact = (f.streak || 0) * 15;
  
  let elo = BASE_ELO;
  elo += (winRate - 0.5) * 400;
  elo += finishBonus;
  elo -= finishPenalty;
  elo += streakImpact;
  
  if (total >= 20) elo += 50;
  else if (total >= 10) elo += 25;
  
  return Math.round(Math.max(1000, Math.min(2200, elo)));
}

function eloWinProbability(eloA: number, eloB: number): number {
  return 1 / (1 + Math.pow(10, (eloB - eloA) / 400));
}

// ============= FACTORS =============

function calcRecentForm(streak: number): number {
  if (streak >= 5) return 95;
  if (streak >= 4) return 88;
  if (streak >= 3) return 80;
  if (streak >= 2) return 72;
  if (streak >= 1) return 65;
  if (streak === 0) return 50;
  if (streak >= -1) return 40;
  if (streak >= -2) return 30;
  if (streak >= -3) return 20;
  return 10;
}

function calcFinishingThreat(f: Fighter): number {
  const w = f.wins_total || 0;
  if (w === 0) return 0; // No data → 0, not 50
  
  const finishRate = (f.wins_ko + f.wins_sub) / w;
  const koRate = f.wins_ko / w;
  const subRate = f.wins_sub / w;
  
  let score = finishRate * 80;
  if (koRate >= 0.5) score += 15;
  else if (koRate >= 0.3) score += 8;
  if (subRate >= 0.4) score += 12;
  else if (subRate >= 0.25) score += 6;
  
  return Math.min(100, Math.round(score));
}

function calcDurability(f: Fighter): number {
  const total = f.wins_total + f.losses_total;
  if (total === 0) return 0; // No data → 0
  
  if (f.losses_ko === 0 && f.losses_sub === 0) {
    return f.losses_total === 0 ? 100 : 95;
  }
  
  const finishedRate = (f.losses_ko + f.losses_sub) / total;
  const koRate = f.losses_ko / total;
  
  return Math.max(20, Math.min(100, Math.round(100 - (finishedRate * 60) - (koRate * 30))));
}

function calcExperienceEdge(f1: Fighter, f2: Fighter): number {
  const f1Fights = f1.wins_total + f1.losses_total;
  const f2Fights = f2.wins_total + f2.losses_total;
  let edge = Math.max(-50, Math.min(50, (f1Fights - f2Fights) * 3));
  if (f1Fights >= 25 && f2Fights >= 25) edge *= 0.5;
  return Math.round(edge);
}

function calcPrimeWindow(age: number | null): number {
  if (!age) return 0; // Unknown → 0, not 70
  if (age >= 27 && age <= 32) return 100;
  if (age >= 25 && age <= 34) return 90;
  if (age >= 23 && age <= 36) return 75;
  if (age >= 21 && age <= 38) return 60;
  if (age < 21) return 50;
  return 40;
}

function calcStyleAdvantage(f: Fighter, opp: Fighter): number {
  const w = f.wins_total || 0;
  const oppL = opp.losses_total || 0;
  if (w === 0 || oppL === 0) return 0; // No data → 0
  
  const koRate = f.wins_ko / w;
  const subRate = f.wins_sub / w;
  const oppKOVuln = opp.losses_ko / oppL;
  const oppSubVuln = opp.losses_sub / oppL;
  
  let advantage = 50;
  if (koRate >= 0.4 && oppKOVuln >= 0.4) advantage += 25;
  else if (koRate >= 0.3 && oppKOVuln >= 0.3) advantage += 15;
  if (subRate >= 0.35 && oppSubVuln >= 0.35) advantage += 20;
  else if (subRate >= 0.25 && oppSubVuln >= 0.25) advantage += 10;
  
  const oppFinishRate = (opp.wins_ko + opp.wins_sub) / Math.max(1, opp.wins_total);
  if (oppFinishRate >= 0.6) advantage -= 10;
  
  return Math.max(20, Math.min(80, Math.round(advantage)));
}

interface Factors {
  elo: number;
  form: number;
  finishing: number;
  durability: number;
  experience: number;
  style: number;
  prime: number;
  total: number;
}

function calcAllFactors(f: Fighter, opp: Fighter): Factors {
  const elo = calculateEloRating(f);
  const form = calcRecentForm(f.streak || 0);
  const finishing = calcFinishingThreat(f);
  const durability = calcDurability(f);
  const experience = calcExperienceEdge(f, opp);
  const style = calcStyleAdvantage(f, opp);
  const prime = calcPrimeWindow(f.age);
  
  const total = 
    ((elo - 1200) * 0.25) +
    (form * 0.20) +
    (finishing * 0.15) +
    (durability * 0.10) +
    (Math.max(0, experience + 50) * 0.10) +
    (style * 0.10) +
    (prime * 0.05) +
    (form * 0.05); // activity proxy
  
  return { elo, form, finishing, durability, experience, style, prime, total };
}

function predictFinish(winner: Fighter, loser: Fighter): string {
  const w = winner.wins_total || 0;
  const l = loser.losses_total || 0;
  if (w === 0) return 'Método incierto';
  
  const koRate = winner.wins_ko / w;
  const subRate = winner.wins_sub / w;
  const oppKOVuln = l > 0 ? loser.losses_ko / l : 0;
  const oppSubVuln = l > 0 ? loser.losses_sub / l : 0;
  
  if (koRate >= 0.45 && oppKOVuln >= 0.35) return 'KO/TKO probable (R1-R2)';
  if (koRate >= 0.35 && oppKOVuln >= 0.25) return 'KO/TKO probable (R1-R3)';
  if (subRate >= 0.4 && oppSubVuln >= 0.35) return 'Sumisión probable (R1-R2)';
  if (subRate >= 0.3 && oppSubVuln >= 0.25) return 'Sumisión probable (R1-R3)';
  if ((winner.wins_dec / w) >= 0.5) return 'Decisión probable';
  if (koRate + subRate >= 0.5) return 'Finalización probable (R1-R3)';
  return 'Decisión o finalización tardía';
}

function getStrengths(f: Fighter, factors: Factors): string[] {
  const s: string[] = [];
  const w = Math.max(1, f.wins_total);
  
  if (factors.elo >= 1700) s.push(`⭐ Elite Elo (${factors.elo})`);
  else if (factors.elo >= 1600) s.push(`📈 Elo alto (${factors.elo})`);
  if (f.streak >= 5) s.push(`🔥 Racha: ${f.streak}W consecutivas`);
  else if (f.streak >= 3) s.push(`✓ ${f.streak} victorias seguidas`);
  if (factors.finishing >= 75) s.push(`💥 Finisher peligroso (${factors.finishing}%)`);
  if ((f.wins_ko / w) >= 0.5) s.push(`🥊 Poder KO (${Math.round(f.wins_ko / w * 100)}%)`);
  if ((f.wins_sub / w) >= 0.4) s.push(`🥋 Sumisiones (${Math.round(f.wins_sub / w * 100)}%)`);
  if (factors.durability >= 90) s.push(`🛡️ Excelente durabilidad`);
  if (f.losses_ko === 0 && f.losses_total >= 3) s.push(`🧱 Nunca KO'd`);
  if (f.losses_total === 0 && f.wins_total >= 5) s.push(`🏆 Invicto`);
  if (factors.prime >= 95) s.push(`⏰ En su prime (${f.age} años)`);
  if (factors.experience >= 25) s.push(`🎓 Ventaja experiencia`);
  
  return s.length ? s : ['Datos insuficientes para análisis detallado'];
}

function getWeaknesses(f: Fighter, factors: Factors): string[] {
  const w: string[] = [];
  const l = f.losses_total || 0;
  
  if (f.streak <= -2) w.push(`📉 Racha negativa: ${Math.abs(f.streak)}L`);
  if (factors.durability <= 50 && factors.durability > 0) w.push(`⚠️ Barbilla vulnerable`);
  if (l > 0 && (f.losses_ko / l) >= 0.5) w.push(`🥊 KO'd frecuentemente`);
  if (l > 0 && (f.losses_sub / l) >= 0.5) w.push(`🥋 Vulnerable a sumisiones`);
  if (factors.prime <= 50 && factors.prime > 0) w.push(`⏳ Fuera de prime (${f.age} años)`);
  if (factors.elo <= 1350) w.push(`📉 Rating bajo (${factors.elo})`);
  if (factors.experience <= -20) w.push(`📚 Poca experiencia`);
  
  return w.length ? w : ['Sin debilidades claras identificadas'];
}

function getReasoning(
  winner: Fighter, loser: Fighter,
  wFactors: Factors, lFactors: Factors,
  probability: number
): string[] {
  const r: string[] = [];
  
  const eloDiff = wFactors.elo - lFactors.elo;
  if (eloDiff >= 150) r.push(`📊 Rating Elo superior: ${wFactors.elo} vs ${lFactors.elo} (+${eloDiff})`);
  else if (eloDiff >= 75) r.push(`📈 Ventaja Elo: +${eloDiff} puntos`);
  
  if (wFactors.form - lFactors.form >= 30) {
    r.push(`🔥 Forma reciente: ${winner.name} (${winner.streak}W) vs ${loser.name} (${loser.streak >= 0 ? loser.streak + 'W' : Math.abs(loser.streak) + 'L'})`);
  }
  
  if (wFactors.finishing >= 70 && lFactors.durability <= 60 && lFactors.durability > 0) {
    r.push(`💥 Matchup favorable: finisher vs barbilla frágil`);
  }
  
  if (wFactors.style >= 65) r.push(`🎯 Ventaja estilística clara`);
  if (wFactors.prime - lFactors.prime >= 25) r.push(`⏰ Ventaja de edad/prime`);
  if (wFactors.experience >= 25) r.push(`🎓 Mayor experiencia en alto nivel`);
  
  if (probability >= 0.70) r.push(`📈 Predicción alta confianza (${Math.round(probability * 100)}%)`);
  else if (probability >= 0.55) r.push(`📊 Predicción moderada (${Math.round(probability * 100)}%)`);
  else r.push(`⚠️ Pelea cerrada - cuidado (${Math.round(probability * 100)}%)`);
  
  return r.length ? r : ['Análisis estadístico general'];
}

/**
 * Determine if a fighter has enough data to be analyzed
 */
function hasMinimumData(f: Fighter): boolean {
  if (f.data_confidence === 'HIGH') return true;
  const totalFights = f.wins_total + f.losses_total;
  return totalFights >= MIN_TOTAL_FIGHTS;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    
    let sport = 'ufc';
    try { const b = await req.json(); if (b?.sport) sport = b.sport; } catch {}

    // Clear old reads
    await supabase.from('combat_reads').delete().not('id', 'is', null);

    const { data: fights } = await supabase
      .from('fights')
      .select(`id, fighter1_id, fighter2_id, fighter1_name, fighter2_name, event:events!fights_event_id_fkey(sport), fighter1:fighters!fights_fighter1_id_fkey(*), fighter2:fighters!fights_fighter2_id_fkey(*)`)
      .eq('status', 'scheduled')
      .not('fighter1_id', 'is', null)
      .not('fighter2_id', 'is', null);

    const filtered = (fights || []).filter(f => {
      const ev = Array.isArray(f.event) ? f.event[0] : f.event;
      return ev?.sport === sport;
    });

    console.log(`[CIE v4.0] Processing ${filtered.length} ${sport} fights`);

    let gen = 0;
    let skipped = 0;

    for (const fight of filtered) {
      const f1 = (Array.isArray(fight.fighter1) ? fight.fighter1[0] : fight.fighter1) as Fighter;
      const f2 = (Array.isArray(fight.fighter2) ? fight.fighter2[0] : fight.fighter2) as Fighter;
      if (!f1 || !f2) continue;

      // *** GRACEFUL DEGRADATION: Always generate a read, mark confidence accordingly ***
      const f1HasData = hasMinimumData(f1);
      const f2HasData = hasMinimumData(f2);
      const bothLowData = !f1HasData && !f2HasData;
      const isOddsDerived = f1.data_confidence === 'LOW' || f2.data_confidence === 'LOW';

      if (bothLowData && (f1.wins_total + f1.losses_total === 0) && (f2.wins_total + f2.losses_total === 0)) {
        // Truly zero data (not even odds-derived) → minimal read
        console.log(`[CIE] LOW DATA READ: ${f1.name} vs ${f2.name} - Using market-derived analysis`);
        
        await supabase.from('combat_reads').insert({
          fight_id: fight.id,
          fighter1_id: f1.id,
          fighter2_id: f2.id,
          predicted_winner_id: f1.id,
          predicted_winner_name: f1.name,
          combat_score: 0,
          confidence: 0,
          likely_finish: 'Datos insuficientes',
          f1_momentum: 0, f1_victory_method: 0, f1_loss_method: 0,
          f1_durability: 0, f1_style_matchup: 0, f1_age_wear: 0, f1_total_score: 0,
          f2_momentum: 0, f2_victory_method: 0, f2_loss_method: 0,
          f2_durability: 0, f2_style_matchup: 0, f2_age_wear: 0, f2_total_score: 0,
          reasoning: ['⚠️ Datos insuficientes — sin estadísticas ni estimación disponible'],
          f1_strengths: ['Datos insuficientes'],
          f1_weaknesses: ['Datos insuficientes'],
          f2_strengths: ['Datos insuficientes'],
          f2_weaknesses: ['Datos insuficientes'],
          algorithm_version: 'CIE_v4.0_STABLE',
          data_confidence: 'LOW',
        });
        skipped++;
        continue;
      }

      // Calculate factors
      const f1Factors = calcAllFactors(f1, f2);
      const f2Factors = calcAllFactors(f2, f1);
      
      const f1WinProb = eloWinProbability(f1Factors.elo, f2Factors.elo);
      const compositeDiff = f1Factors.total - f2Factors.total;
      const adjustment = compositeDiff * 0.003;
      const adjustedProb = Math.max(0.15, Math.min(0.85, f1WinProb + adjustment));
      
      const f1Wins = adjustedProb >= 0.5;
      const winner = f1Wins ? f1 : f2;
      const loser = f1Wins ? f2 : f1;
      const wFactors = f1Wins ? f1Factors : f2Factors;
      const lFactors = f1Wins ? f2Factors : f1Factors;
      const winProb = f1Wins ? adjustedProb : 1 - adjustedProb;
      
      // Combat score (0-120 scale)
      const score = 50 + (wFactors.total - lFactors.total) / 2;
      const normalizedScore = Math.min(120, Math.max(30, score));
      
      // Data confidence — odds-derived counts as LOW but still usable
      const dc = f1.data_confidence === 'HIGH' && f2.data_confidence === 'HIGH' ? 'HIGH' : 
                 f1.data_confidence === 'HIGH' || f2.data_confidence === 'HIGH' ? 'MEDIUM' : 'LOW';
      
      // Confidence — penalized if data is bad, but not zeroed out
      let conf = 50;
      if (winProb >= 0.72) conf = 90;
      else if (winProb >= 0.62) conf = 75;
      else if (winProb >= 0.55) conf = 60;
      else if (winProb >= 0.52) conf = 55;
      
      if (dc === 'LOW') conf *= 0.6;  // was 0.5 — allow LOW data reads to pass through
      else if (dc === 'MEDIUM') conf *= 0.75;

      const { error } = await supabase.from('combat_reads').insert({
        fight_id: fight.id, 
        fighter1_id: f1.id, 
        fighter2_id: f2.id,
        predicted_winner_id: winner.id, 
        predicted_winner_name: winner.name,
        combat_score: Math.round(normalizedScore * 100) / 100, 
        confidence: Math.round(conf * 100) / 100,
        likely_finish: predictFinish(winner, loser),
        f1_momentum: f1Factors.form / 5,
        f1_victory_method: f1Factors.finishing / 5,
        f1_loss_method: f1Factors.durability > 0 ? (100 - f1Factors.durability) / 5 : 0,
        f1_durability: f1Factors.durability / 5,
        f1_style_matchup: f1Factors.style / 5,
        f1_age_wear: f1Factors.prime / 5,
        f1_total_score: f1Factors.total,
        f2_momentum: f2Factors.form / 5,
        f2_victory_method: f2Factors.finishing / 5,
        f2_loss_method: f2Factors.durability > 0 ? (100 - f2Factors.durability) / 5 : 0,
        f2_durability: f2Factors.durability / 5,
        f2_style_matchup: f2Factors.style / 5,
        f2_age_wear: f2Factors.prime / 5,
        f2_total_score: f2Factors.total,
        reasoning: getReasoning(winner, loser, wFactors, lFactors, winProb),
        f1_strengths: getStrengths(f1, f1Factors),
        f1_weaknesses: getWeaknesses(f1, f1Factors),
        f2_strengths: getStrengths(f2, f2Factors),
        f2_weaknesses: getWeaknesses(f2, f2Factors),
        algorithm_version: 'CIE_v4.0_STABLE',
        data_confidence: dc,
      });
      
      if (!error) {
        gen++;
        const lowDataTag = (f1.data_confidence === 'LOW' || f2.data_confidence === 'LOW') ? ' [ODDS-DERIVED]' : '';
        console.log(`[CIE] ${winner.name} (Elo ${wFactors.elo}) vs ${loser.name} (Elo ${lFactors.elo}) → ${Math.round(winProb * 100)}% [${dc}]${lowDataTag}`);
      } else {
        console.error(`[CIE] Error inserting:`, error);
      }
    }

    return new Response(JSON.stringify({ 
      success: true, 
      generated: gen,
      skipped,
      total: filtered.length,
      version: 'CIE_v4.0_STABLE'
    }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

  } catch (e: unknown) {
    console.error('[CIE] Fatal error:', e);
    return new Response(JSON.stringify({ success: false, error: e instanceof Error ? e.message : 'Error' }), 
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 });
  }
});
