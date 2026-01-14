import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface FightWithAnalysis {
  id: string;
  external_id: string;
  fighter1_name: string;
  fighter2_name: string;
  weight_class: string | null;
  status: string;
  event: {
    id: string;
    name: string;
    event_date: string;
    sport: string;
  } | null;
  fighter1: {
    id: string;
    name: string;
    record: string | null;
    age: number | null;
    stance: string | null;
    wins_total: number;
    wins_ko: number;
    wins_sub: number;
    wins_dec: number;
    losses_total: number;
    losses_ko: number;
    losses_sub: number;
    losses_dec: number;
    streak: number;
    data_confidence: string;
  } | null;
  fighter2: {
    id: string;
    name: string;
    record: string | null;
    age: number | null;
    stance: string | null;
    wins_total: number;
    wins_ko: number;
    wins_sub: number;
    wins_dec: number;
    losses_total: number;
    losses_ko: number;
    losses_sub: number;
    losses_dec: number;
    streak: number;
    data_confidence: string;
  } | null;
  combat_read: {
    id: string;
    predicted_winner_name: string;
    combat_score: number;
    confidence: number;
    likely_finish: string;
    f1_momentum: number;
    f1_victory_method: number;
    f1_loss_method: number;
    f1_durability: number;
    f1_style_matchup: number;
    f1_age_wear: number;
    f1_total_score: number;
    f2_momentum: number;
    f2_victory_method: number;
    f2_loss_method: number;
    f2_durability: number;
    f2_style_matchup: number;
    f2_age_wear: number;
    f2_total_score: number;
    reasoning: string[];
    f1_strengths: string[];
    f1_weaknesses: string[];
    f2_strengths: string[];
    f2_weaknesses: string[];
    data_confidence: string;
  } | null;
  market_evaluation: {
    id: string;
    pick_type: string;
    bet_allowed: boolean;
    block_reason: string | null;
    our_probability: number | null;
    implied_probability: number | null;
    best_odds: number | null;
    bookmaker: string | null;
    ev: number | null;
    kelly: number | null;
    edge: number | null;
    bookmaker_count: number;
    pinnacle_included: boolean;
  } | null;
  odds: Array<{
    bookmaker: string;
    fighter1_odds: number;
    fighter2_odds: number;
  }>;
}

export function useFightsData(sport: 'ufc' | 'boxing') {
  return useQuery({
    queryKey: ['fights', sport],
    queryFn: async (): Promise<FightWithAnalysis[]> => {
      // Get fights with all related data
      const { data: fights, error } = await supabase
        .from('fights')
        .select(`
          id,
          external_id,
          fighter1_name,
          fighter2_name,
          weight_class,
          status,
          event:events!fights_event_id_fkey(
            id,
            name,
            event_date,
            sport
          ),
          fighter1:fighters!fights_fighter1_id_fkey(
            id,
            name,
            record,
            age,
            stance,
            wins_total,
            wins_ko,
            wins_sub,
            wins_dec,
            losses_total,
            losses_ko,
            losses_sub,
            losses_dec,
            streak,
            data_confidence
          ),
          fighter2:fighters!fights_fighter2_id_fkey(
            id,
            name,
            record,
            age,
            stance,
            wins_total,
            wins_ko,
            wins_sub,
            wins_dec,
            losses_total,
            losses_ko,
            losses_sub,
            losses_dec,
            streak,
            data_confidence
          )
        `)
        .eq('status', 'scheduled')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Filter by sport from event
      const sportFiltered = (fights || []).filter(f => {
        const event = Array.isArray(f.event) ? f.event[0] : f.event;
        return event?.sport === sport;
      });

      // Get combat reads and market evaluations for these fights
      const fightIds = sportFiltered.map(f => f.id);

      const { data: combatReads } = await supabase
        .from('combat_reads')
        .select('*')
        .in('fight_id', fightIds);

      const { data: marketEvals } = await supabase
        .from('market_evaluations')
        .select('*')
        .in('fight_id', fightIds);

      const { data: odds } = await supabase
        .from('odds')
        .select('fight_id, bookmaker, fighter1_odds, fighter2_odds')
        .in('fight_id', fightIds);

      // Map data together
      return sportFiltered.map(fight => {
        const combatRead = combatReads?.find(cr => cr.fight_id === fight.id);
        const marketEval = marketEvals?.find(me => me.fight_id === fight.id);
        const fightOdds = odds?.filter(o => o.fight_id === fight.id) || [];

        return {
          id: fight.id,
          external_id: fight.external_id || '',
          fighter1_name: fight.fighter1_name,
          fighter2_name: fight.fighter2_name,
          weight_class: fight.weight_class,
          status: fight.status || 'scheduled',
          event: Array.isArray(fight.event) ? fight.event[0] : fight.event,
          fighter1: Array.isArray(fight.fighter1) ? fight.fighter1[0] : fight.fighter1,
          fighter2: Array.isArray(fight.fighter2) ? fight.fighter2[0] : fight.fighter2,
          combat_read: combatRead ? {
            ...combatRead,
            reasoning: combatRead.reasoning as string[] || [],
            f1_strengths: combatRead.f1_strengths as string[] || [],
            f1_weaknesses: combatRead.f1_weaknesses as string[] || [],
            f2_strengths: combatRead.f2_strengths as string[] || [],
            f2_weaknesses: combatRead.f2_weaknesses as string[] || [],
          } : null,
          market_evaluation: marketEval || null,
          odds: fightOdds.map(o => ({
            bookmaker: o.bookmaker,
            fighter1_odds: o.fighter1_odds || 0,
            fighter2_odds: o.fighter2_odds || 0,
          })),
        };
      });
    },
    staleTime: 60000, // 1 minute
  });
}

export function useSyncData() {
  const syncEvents = async () => {
    const { data, error } = await supabase.functions.invoke('sync-mma-events');
    if (error) throw error;
    return data;
  };

  const generateCombatReads = async () => {
    const { data, error } = await supabase.functions.invoke('generate-combat-reads');
    if (error) throw error;
    return data;
  };

  const generateMarketEvaluations = async () => {
    const { data, error } = await supabase.functions.invoke('generate-market-evaluations');
    if (error) throw error;
    return data;
  };

  const fullSync = async () => {
    await syncEvents();
    await generateCombatReads();
    await generateMarketEvaluations();
  };

  return { syncEvents, generateCombatReads, generateMarketEvaluations, fullSync };
}

export function useSyncBoxingData() {
  const syncEvents = async () => {
    const { data, error } = await supabase.functions.invoke('sync-boxing-events');
    if (error) throw error;
    return data;
  };

  const generateCombatReads = async () => {
    const { data, error } = await supabase.functions.invoke('generate-combat-reads', {
      body: { sport: 'boxing' }
    });
    if (error) throw error;
    return data;
  };

  const generateMarketEvaluations = async () => {
    const { data, error } = await supabase.functions.invoke('generate-market-evaluations', {
      body: { sport: 'boxing' }
    });
    if (error) throw error;
    return data;
  };

  const fullSync = async () => {
    await syncEvents();
    await generateCombatReads();
    await generateMarketEvaluations();
  };

  return { syncEvents, generateCombatReads, generateMarketEvaluations, fullSync };
}
