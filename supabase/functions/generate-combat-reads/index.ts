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
  data_confidence: string;
}

function calcFactors(f: Fighter, opp: Fighter) {
  const w = f.wins_total || 0, l = f.losses_total || 0;
  const streak = f.streak || 0;
  
  const momentum = streak >= 5 ? 20 : streak >= 3 ? 15 : streak >= 1 ? 10 : streak === 0 ? 5 : 0;
  
  const finishRate = w > 0 ? ((f.wins_ko || 0) + (f.wins_sub || 0)) / w : 0;
  const victoryMethod = finishRate >= 0.7 ? 20 : finishRate >= 0.5 ? 15 : finishRate >= 0.3 ? 10 : 5;
  
  const koLossRate = l > 0 ? (f.losses_ko || 0) / l : 0;
  const lossMethod = l === 0 ? 20 : koLossRate >= 0.5 ? 0 : koLossRate >= 0.3 ? 10 : 15;
  
  const totalFights = w + l;
  const finishedRate = totalFights > 0 ? ((f.losses_ko || 0) + (f.losses_sub || 0)) / totalFights : 0;
  const durability = finishedRate === 0 ? 20 : finishedRate <= 0.1 ? 15 : finishedRate <= 0.25 ? 10 : 5;
  
  const fKoRate = w > 0 ? (f.wins_ko || 0) / w : 0;
  const fSubRate = w > 0 ? (f.wins_sub || 0) / w : 0;
  const oppL = opp.losses_total || 1;
  const oKoVuln = (opp.losses_ko || 0) / oppL;
  const oSubVuln = (opp.losses_sub || 0) / oppL;
  let styleMatchup = 10;
  if (fKoRate >= 0.4 && oKoVuln >= 0.3) styleMatchup += 5;
  if (fSubRate >= 0.3 && oSubVuln >= 0.3) styleMatchup += 5;
  styleMatchup = Math.min(styleMatchup, 20);
  
  const age = f.age || 30;
  let ageWear = 15;
  if (age >= 40) ageWear -= 8;
  else if (age >= 38) ageWear -= 5;
  else if (age >= 35) ageWear -= 2;
  if (totalFights >= 40) ageWear -= 4;
  ageWear = Math.max(Math.min(ageWear, 20), 0);
  
  return { momentum, victoryMethod, lossMethod, durability, styleMatchup, ageWear };
}

function getStrengths(f: Fighter): string[] {
  const s: string[] = [], w = Math.max(f.wins_total || 1, 1);
  if (f.streak >= 5) s.push(`🔥 Racha: ${f.streak}W`);
  else if (f.streak >= 3) s.push(`${f.streak} victorias seguidas`);
  if ((f.wins_ko || 0) / w >= 0.5) s.push(`💪 Poder KO (${Math.round((f.wins_ko || 0) / w * 100)}%)`);
  if ((f.wins_sub || 0) / w >= 0.4) s.push(`🥋 Sumisiones (${Math.round((f.wins_sub || 0) / w * 100)}%)`);
  if (f.losses_ko === 0 && f.losses_total >= 2) s.push(`🛡️ Nunca KO'd`);
  if (f.losses_total === 0 && f.wins_total >= 3) s.push(`⭐ Invicto`);
  return s.length ? s : ['Sin datos'];
}

function getWeaknesses(f: Fighter): string[] {
  const w: string[] = [], l = f.losses_total || 0;
  if (f.streak <= -2) w.push(`📉 ${Math.abs(f.streak)} derrotas seguidas`);
  if (l > 0 && (f.losses_ko || 0) / l >= 0.5) w.push(`⚠️ Mentón frágil`);
  if ((f.age || 0) >= 37) w.push(`⏳ Edad: ${f.age}`);
  return w.length ? w : ['Sin debilidades claras'];
}

function predictFinish(winner: Fighter, loser: Fighter): string {
  const wW = Math.max(winner.wins_total || 1, 1), lL = Math.max(loser.losses_total || 1, 1);
  const koRate = (winner.wins_ko || 0) / wW, subRate = (winner.wins_sub || 0) / wW;
  const koVuln = (loser.losses_ko || 0) / lL;
  if (koRate >= 0.5 && koVuln >= 0.3) return 'KO/TKO';
  if (subRate >= 0.4) return 'Sumisión';
  if ((winner.wins_dec || 0) / wW >= 0.5) return 'Decisión';
  return 'Decisión o finalización';
}

function getReasoning(winner: Fighter, loser: Fighter, diff: number): string[] {
  const r: string[] = [];
  if (winner.streak >= 3) r.push(`${winner.name} en racha de ${winner.streak} victorias`);
  if ((winner.wins_ko || 0) > (loser.wins_ko || 0) + 3) r.push(`Mayor poder de KO`);
  if (diff < 10) r.push(`⚠️ Combate muy parejo`);
  if (diff >= 20) r.push(`Favoritismo claro por métricas`);
  return r.length ? r : ['Análisis basado en estadísticas disponibles'];
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    
    let sport = 'ufc';
    try { const b = await req.json(); if (b?.sport) sport = b.sport; } catch {}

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

    let gen = 0;
    for (const fight of filtered) {
      const f1 = (Array.isArray(fight.fighter1) ? fight.fighter1[0] : fight.fighter1) as Fighter;
      const f2 = (Array.isArray(fight.fighter2) ? fight.fighter2[0] : fight.fighter2) as Fighter;
      if (!f1 || !f2) continue;

      const f1F = calcFactors(f1, f2), f2F = calcFactors(f2, f1);
      const f1T = Object.values(f1F).reduce((a, b) => a + b, 0);
      const f2T = Object.values(f2F).reduce((a, b) => a + b, 0);
      const winner = f1T >= f2T ? f1 : f2, loser = f1T >= f2T ? f2 : f1;
      const diff = Math.abs(f1T - f2T);
      const score = 50 + (diff / 120) * 50;
      const dq = (f1.data_confidence === 'HIGH' && f2.data_confidence === 'HIGH') ? 1 : 0.5;
      const conf = Math.min(diff * 3, 100) * dq;
      const dc = f1.data_confidence === 'HIGH' && f2.data_confidence === 'HIGH' ? 'HIGH' : 
                 f1.data_confidence === 'HIGH' || f2.data_confidence === 'HIGH' ? 'MEDIUM' : 'LOW';

      const { error } = await supabase.from('combat_reads').insert({
        fight_id: fight.id, fighter1_id: f1.id, fighter2_id: f2.id,
        predicted_winner_id: winner.id, predicted_winner_name: winner.name,
        combat_score: Math.round(score * 100) / 100, confidence: Math.round(conf * 100) / 100,
        likely_finish: predictFinish(winner, loser),
        f1_momentum: f1F.momentum, f1_victory_method: f1F.victoryMethod, f1_loss_method: f1F.lossMethod,
        f1_durability: f1F.durability, f1_style_matchup: f1F.styleMatchup, f1_age_wear: f1F.ageWear, f1_total_score: f1T,
        f2_momentum: f2F.momentum, f2_victory_method: f2F.victoryMethod, f2_loss_method: f2F.lossMethod,
        f2_durability: f2F.durability, f2_style_matchup: f2F.styleMatchup, f2_age_wear: f2F.ageWear, f2_total_score: f2T,
        reasoning: getReasoning(winner, loser, diff),
        f1_strengths: getStrengths(f1), f1_weaknesses: getWeaknesses(f1),
        f2_strengths: getStrengths(f2), f2_weaknesses: getWeaknesses(f2),
        algorithm_version: 'CIE_v2.0', data_confidence: dc,
      });
      if (!error) gen++;
    }

    return new Response(JSON.stringify({ success: true, generated: gen, total: filtered.length }), 
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

  } catch (e: unknown) {
    return new Response(JSON.stringify({ success: false, error: e instanceof Error ? e.message : 'Error' }), 
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 });
  }
});
