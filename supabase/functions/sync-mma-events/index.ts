import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface OddsApiEvent {
  id: string;
  sport_key: string;
  commence_time: string;
  home_team: string;
  away_team: string;
  bookmakers: Array<{
    key: string;
    title: string;
    last_update: string;
    markets: Array<{
      key: string;
      outcomes: Array<{ name: string; price: number }>;
    }>;
  }>;
}

// Compact fighter database - key stats only
const FIGHTERS: Record<string, [number,number,number,number,number,number,number,number,number,number,string?]> = {
  // [wins,losses,draws,wins_ko,wins_sub,wins_dec,losses_ko,losses_sub,losses_dec,streak,stance]
  "alex pereira":[12,2,0,10,0,2,0,0,2,8,"Orthodox"],
  "magomed ankalaev":[19,1,1,10,1,8,1,0,0,13],
  "jamahal hill":[12,2,0,7,0,5,2,0,0,-2],
  "dricus du plessis":[22,2,0,14,4,4,1,0,1,10],
  "sean strickland":[29,6,0,12,2,15,3,0,3,2,"Southpaw"],
  "israel adesanya":[24,3,0,16,0,8,1,1,1,1,"Switch"],
  "robert whittaker":[26,7,0,11,2,13,3,0,4,1],
  "khamzat chimaev":[13,0,0,6,6,1,0,0,0,13],
  "caio borralho":[17,1,0,5,3,9,0,0,1,8],
  "belal muhammad":[24,3,0,5,2,17,1,0,2,11],
  "leon edwards":[22,3,0,7,3,12,1,0,2,1,"Southpaw"],
  "shavkat rakhmonov":[18,0,0,8,10,0,0,0,0,18],
  "islam makhachev":[26,1,0,5,12,9,1,0,0,15,"Southpaw"],
  "arman tsarukyan":[22,3,0,8,4,10,0,1,2,8],
  "charles oliveira":[34,10,0,10,22,2,3,2,5,-1],
  "dustin poirier":[30,9,0,15,8,7,2,3,4,-2,"Southpaw"],
  "justin gaethje":[25,5,0,20,0,5,3,1,1,-1],
  "ilia topuria":[16,0,0,13,2,1,0,0,0,16],
  "max holloway":[26,7,0,12,2,12,1,0,6,1],
  "alexander volkanovski":[26,4,0,13,3,10,3,0,1,-2],
  "merab dvalishvili":[18,4,0,3,1,14,0,0,4,11],
  "sean omalley":[18,2,0,13,0,5,1,0,1,-1,"Southpaw"],
  "cory sandhagen":[17,5,0,7,4,6,1,0,4,2],
  "alexandre pantoja":[28,5,0,6,12,10,1,0,4,6],
  "jon jones":[28,1,0,10,7,11,0,0,1,2],
  "tom aspinall":[15,3,0,11,3,1,2,0,1,6],
  "ciryl gane":[12,2,0,6,2,4,1,0,1,2],
  "zhang weili":[24,3,0,11,7,6,1,0,2,5],
  "reinier de ridder":[18,2,0,3,14,1,1,0,1,1],
};

function getFighterData(name: string): { wins: number; losses: number; draws: number; wins_ko: number; wins_sub: number; wins_dec: number; losses_ko: number; losses_sub: number; losses_dec: number; streak: number; stance: string | null } | null {
  const key = name.toLowerCase().trim().replace(/[^a-z\s]/g, '').replace(/\s+/g, ' ');
  const data = FIGHTERS[key];
  if (!data) return null;
  return {
    wins: data[0], losses: data[1], draws: data[2],
    wins_ko: data[3], wins_sub: data[4], wins_dec: data[5],
    losses_ko: data[6], losses_sub: data[7], losses_dec: data[8],
    streak: data[9], stance: data[10] || null
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const oddsApiKey = Deno.env.get('THE_ODDS_API_KEY');

    if (!oddsApiKey) throw new Error('THE_ODDS_API_KEY not configured');

    const supabase = createClient(supabaseUrl, supabaseKey);
    const results = { events: 0, fights: 0, odds: 0, fighters: 0, enriched: 0 };

    const mmaResponse = await fetch(
      `https://api.the-odds-api.com/v4/sports/mma_mixed_martial_arts/odds?apiKey=${oddsApiKey}&regions=us,eu,uk&markets=h2h&oddsFormat=american`
    );

    if (!mmaResponse.ok) throw new Error(`Odds API error: ${mmaResponse.status}`);

    const mmaEvents: OddsApiEvent[] = await mmaResponse.json();
    const eventsByDate = new Map<string, OddsApiEvent[]>();
    
    for (const event of mmaEvents) {
      const dateKey = event.commence_time.split('T')[0];
      if (!eventsByDate.has(dateKey)) eventsByDate.set(dateKey, []);
      eventsByDate.get(dateKey)!.push(event);
    }

    for (const [dateKey, fights] of eventsByDate) {
      const { data: eventData, error: eventError } = await supabase
        .from('events')
        .upsert({
          external_id: `mma_${dateKey}`,
          name: `MMA Event - ${dateKey}`,
          sport: 'ufc',
          event_date: fights[0].commence_time,
          status: 'upcoming',
          data_source: 'the-odds-api',
          last_synced_at: new Date().toISOString()
        }, { onConflict: 'external_id' })
        .select()
        .single();

      if (eventError) continue;
      results.events++;

      for (const fight of fights) {
        const f1Name = fight.home_team;
        const f2Name = fight.away_team;
        const f1Stats = getFighterData(f1Name);
        const f2Stats = getFighterData(f2Name);

        const { data: f1Data } = await supabase
          .from('fighters')
          .upsert({
            external_id: `fighter_${f1Name.toLowerCase().replace(/\s/g, '_')}`,
            name: f1Name,
            sport: 'ufc',
            stance: f1Stats?.stance,
            record: f1Stats ? `${f1Stats.wins}-${f1Stats.losses}-${f1Stats.draws}` : null,
            wins_total: f1Stats?.wins || 0,
            wins_ko: f1Stats?.wins_ko || 0,
            wins_sub: f1Stats?.wins_sub || 0,
            wins_dec: f1Stats?.wins_dec || 0,
            losses_total: f1Stats?.losses || 0,
            losses_ko: f1Stats?.losses_ko || 0,
            losses_sub: f1Stats?.losses_sub || 0,
            losses_dec: f1Stats?.losses_dec || 0,
            streak: f1Stats?.streak || 0,
            data_source: f1Stats ? 'local-database' : 'the-odds-api',
            data_confidence: f1Stats ? 'HIGH' : 'LOW',
            last_synced_at: new Date().toISOString()
          }, { onConflict: 'external_id' })
          .select()
          .single();

        const { data: f2Data } = await supabase
          .from('fighters')
          .upsert({
            external_id: `fighter_${f2Name.toLowerCase().replace(/\s/g, '_')}`,
            name: f2Name,
            sport: 'ufc',
            stance: f2Stats?.stance,
            record: f2Stats ? `${f2Stats.wins}-${f2Stats.losses}-${f2Stats.draws}` : null,
            wins_total: f2Stats?.wins || 0,
            wins_ko: f2Stats?.wins_ko || 0,
            wins_sub: f2Stats?.wins_sub || 0,
            wins_dec: f2Stats?.wins_dec || 0,
            losses_total: f2Stats?.losses || 0,
            losses_ko: f2Stats?.losses_ko || 0,
            losses_sub: f2Stats?.losses_sub || 0,
            losses_dec: f2Stats?.losses_dec || 0,
            streak: f2Stats?.streak || 0,
            data_source: f2Stats ? 'local-database' : 'the-odds-api',
            data_confidence: f2Stats ? 'HIGH' : 'LOW',
            last_synced_at: new Date().toISOString()
          }, { onConflict: 'external_id' })
          .select()
          .single();

        if (f1Data) { results.fighters++; if (f1Stats) results.enriched++; }
        if (f2Data) { results.fighters++; if (f2Stats) results.enriched++; }

        const { data: fightData, error: fightError } = await supabase
          .from('fights')
          .upsert({
            external_id: fight.id,
            event_id: eventData.id,
            fighter1_id: f1Data?.id,
            fighter2_id: f2Data?.id,
            fighter1_name: f1Name,
            fighter2_name: f2Name,
            status: 'scheduled',
            data_source: 'the-odds-api',
            last_synced_at: new Date().toISOString()
          }, { onConflict: 'external_id' })
          .select()
          .single();

        if (fightError) continue;
        results.fights++;

        for (const bookmaker of fight.bookmakers) {
          const h2hMarket = bookmaker.markets.find(m => m.key === 'h2h');
          if (!h2hMarket) continue;

          const f1Odds = h2hMarket.outcomes.find(o => o.name === f1Name)?.price;
          const f2Odds = h2hMarket.outcomes.find(o => o.name === f2Name)?.price;

          if (f1Odds !== undefined && f2Odds !== undefined) {
            await supabase.from('odds').upsert({
              fight_id: fightData.id,
              bookmaker: bookmaker.title,
              bookmaker_key: bookmaker.key,
              fighter1_odds: f1Odds,
              fighter2_odds: f2Odds,
              market_type: 'h2h',
              is_pinnacle: bookmaker.key === 'pinnacle',
              last_update: bookmaker.last_update,
              data_source: 'the-odds-api'
            }, { onConflict: 'fight_id,bookmaker_key', ignoreDuplicates: false });
            results.odds++;
          }
        }
      }
    }

    return new Response(
      JSON.stringify({ success: true, message: `Synced: ${results.events} events, ${results.fights} fights, ${results.enriched} enriched fighters`, results }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('Sync error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : 'Unknown error' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
