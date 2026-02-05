import { createClient } from "npm:@supabase/supabase-js@2.49.1";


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

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  console.log('[SYNC] Starting MMA sync...');

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const oddsApiKey = Deno.env.get('THE_ODDS_API_KEY');

    if (!oddsApiKey) {
      console.log('[SYNC] Missing THE_ODDS_API_KEY');
      return new Response(JSON.stringify({ success: false, error: 'Missing API key' }), { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 
      });
    }

    console.log('[SYNC] API key found, creating client...');
    const supabase = createClient(supabaseUrl, supabaseKey);
    const results = { events: 0, fights: 0, odds: 0, fighters: 0, enriched: 0 };

    console.log('[SYNC] Fetching from The Odds API...');
    
    const mmaResponse = await fetch(
      `https://api.the-odds-api.com/v4/sports/mma_mixed_martial_arts/odds?apiKey=${oddsApiKey}&regions=us&markets=h2h&oddsFormat=american`
    );

    if (!mmaResponse.ok) {
      const errText = await mmaResponse.text();
      console.log(`[SYNC] Odds API error: ${mmaResponse.status} - ${errText}`);
      return new Response(JSON.stringify({ success: false, error: `Odds API: ${mmaResponse.status}` }), { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 502 
      });
    }

    const mmaEvents: OddsApiEvent[] = await mmaResponse.json();
    console.log(`[SYNC] Got ${mmaEvents.length} events from API`);

    // Process max 5 events to avoid timeout
    const eventsToProcess = mmaEvents.slice(0, 5);

    for (const event of eventsToProcess) {
      const dateKey = event.commence_time.split('T')[0];
      const f1Name = event.home_team;
      const f2Name = event.away_team;

      console.log(`[SYNC] ${f1Name} vs ${f2Name}`);

      // Upsert event
      const { data: eventData, error: eventError } = await supabase
        .from('events')
        .upsert({
          external_id: `mma_${dateKey}`,
          name: `MMA Event - ${dateKey}`,
          sport: 'ufc',
          event_date: event.commence_time,
          status: 'upcoming',
          data_source: 'the-odds-api',
          last_synced_at: new Date().toISOString()
        }, { onConflict: 'external_id' })
        .select()
        .single();

      if (eventError) continue;
      results.events++;

      const f1Stats = getFighterData(f1Name);
      const f2Stats = getFighterData(f2Name);

      // Upsert fighters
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

      // Upsert fight
      const { data: fightData, error: fightError } = await supabase
        .from('fights')
        .upsert({
          external_id: event.id,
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

      if (fightError) {
        console.error(`[SYNC] Fight error:`, fightError.message);
        continue;
      }
      results.fights++;

      // Only first 3 bookmakers per fight to speed up
      const bookmakers = event.bookmakers.slice(0, 3);
      for (const bookmaker of bookmakers) {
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

    console.log(`[SYNC] Complete! ${JSON.stringify(results)}`);

    return new Response(
      JSON.stringify({ success: true, message: `Synced: ${results.events} events, ${results.fights} fights, ${results.enriched} enriched`, results }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('[SYNC] Error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : 'Unknown error' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
