import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface OddsApiEvent {
  id: string;
  sport_key: string;
  sport_title: string;
  commence_time: string;
  home_team: string;
  away_team: string;
  bookmakers: Array<{
    key: string;
    title: string;
    last_update: string;
    markets: Array<{
      key: string;
      outcomes: Array<{
        name: string;
        price: number;
      }>;
    }>;
  }>;
}

interface UFCFighterData {
  name: string;
  nickname?: string;
  age?: number;
  height?: string;
  weight?: string;
  reach?: string;
  stance?: string;
  wins: number;
  losses: number;
  draws: number;
  wins_by_ko?: number;
  wins_by_sub?: number;
  wins_by_dec?: number;
  losses_by_ko?: number;
  losses_by_sub?: number;
  losses_by_dec?: number;
  win_streak?: number;
  loss_streak?: number;
}

// Fetch fighter stats from RapidAPI UFC Fighter Data
async function fetchFighterStats(fighterName: string, rapidApiKey: string): Promise<UFCFighterData | null> {
  try {
    // Format name for API: "Conor McGregor" -> "conor_mcgregor"
    const formattedName = fighterName
      .toLowerCase()
      .replace(/[^a-z\s]/g, '')
      .replace(/\s+/g, '_')
      .trim();
    
    console.log(`Fetching stats for: ${fighterName} (formatted: ${formattedName})`);
    
    const response = await fetch(
      `https://ufc-fighter-data.p.rapidapi.com/fighter/${formattedName}`,
      {
        headers: {
          'X-RapidAPI-Key': rapidApiKey,
          'X-RapidAPI-Host': 'ufc-fighter-data.p.rapidapi.com'
        }
      }
    );
    
    if (!response.ok) {
      console.log(`Fighter not found in UFC API: ${fighterName}`);
      return null;
    }
    
    const data = await response.json();
    console.log(`Found stats for ${fighterName}:`, data);
    
    // Parse the response (adapt based on actual API response structure)
    return {
      name: data.name || fighterName,
      nickname: data.nickname,
      age: data.age,
      height: data.height,
      reach: data.reach,
      stance: data.stance,
      wins: data.wins || data.record?.wins || 0,
      losses: data.losses || data.record?.losses || 0,
      draws: data.draws || data.record?.draws || 0,
      wins_by_ko: data.wins_by_ko || data.winsBy?.ko || 0,
      wins_by_sub: data.wins_by_sub || data.winsBy?.submission || 0,
      wins_by_dec: data.wins_by_dec || data.winsBy?.decision || 0,
      losses_by_ko: data.losses_by_ko || data.lossesBy?.ko || 0,
      losses_by_sub: data.losses_by_sub || data.lossesBy?.submission || 0,
      losses_by_dec: data.losses_by_dec || data.lossesBy?.decision || 0,
      win_streak: data.win_streak || data.currentStreak?.wins || 0,
      loss_streak: data.loss_streak || data.currentStreak?.losses || 0,
    };
  } catch (error) {
    console.error(`Error fetching fighter stats for ${fighterName}:`, error);
    return null;
  }
}

// Fallback: Fetch from UFC-API SportAPI
async function fetchFighterStatsFromSportAPI(fighterName: string, rapidApiKey: string): Promise<UFCFighterData | null> {
  try {
    const response = await fetch(
      `https://mma-stats2.p.rapidapi.com/api/fighters/search?query=${encodeURIComponent(fighterName)}`,
      {
        headers: {
          'X-RapidAPI-Key': rapidApiKey,
          'X-RapidAPI-Host': 'mma-stats2.p.rapidapi.com'
        }
      }
    );
    
    if (!response.ok) {
      return null;
    }
    
    const data = await response.json();
    const fighter = data?.data?.[0] || data?.[0];
    
    if (!fighter) return null;
    
    console.log(`Found via SportAPI: ${fighterName}`, fighter);
    
    return {
      name: fighter.name || fighterName,
      nickname: fighter.nickname,
      age: fighter.age,
      height: fighter.height,
      reach: fighter.reach,
      stance: fighter.stance,
      wins: fighter.wins || 0,
      losses: fighter.losses || 0,
      draws: fighter.draws || 0,
      wins_by_ko: fighter.wins_by_ko || fighter.tkos || 0,
      wins_by_sub: fighter.wins_by_sub || fighter.submissions || 0,
      wins_by_dec: fighter.wins_by_dec || 0,
      losses_by_ko: fighter.losses_by_ko || 0,
      losses_by_sub: fighter.losses_by_sub || 0,
      losses_by_dec: fighter.losses_by_dec || 0,
      win_streak: fighter.win_streak || 0,
      loss_streak: fighter.loss_streak || 0,
    };
  } catch (error) {
    console.error(`SportAPI error for ${fighterName}:`, error);
    return null;
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const oddsApiKey = Deno.env.get('THE_ODDS_API_KEY');
    const rapidApiKey = Deno.env.get('RAPIDAPI_KEY');

    if (!oddsApiKey) {
      throw new Error('THE_ODDS_API_KEY not configured');
    }

    const supabase = createClient(supabaseUrl, supabaseKey);
    const results = { events: 0, fights: 0, odds: 0, fighters: 0, enriched: 0 };

    // Fetch MMA events with odds
    const mmaResponse = await fetch(
      `https://api.the-odds-api.com/v4/sports/mma_mixed_martial_arts/odds?apiKey=${oddsApiKey}&regions=us,eu,uk&markets=h2h&oddsFormat=american`
    );

    if (!mmaResponse.ok) {
      const errorText = await mmaResponse.text();
      throw new Error(`Odds API error: ${mmaResponse.status} - ${errorText}`);
    }

    const mmaEvents: OddsApiEvent[] = await mmaResponse.json();
    console.log(`Fetched ${mmaEvents.length} MMA events from The Odds API`);

    // Group events by date for event creation
    const eventsByDate = new Map<string, OddsApiEvent[]>();
    for (const event of mmaEvents) {
      const dateKey = event.commence_time.split('T')[0];
      if (!eventsByDate.has(dateKey)) {
        eventsByDate.set(dateKey, []);
      }
      eventsByDate.get(dateKey)!.push(event);
    }

    // Process each date as an event
    for (const [dateKey, fights] of eventsByDate) {
      // Create or update event
      const eventName = `MMA Event - ${dateKey}`;
      const { data: eventData, error: eventError } = await supabase
        .from('events')
        .upsert({
          external_id: `mma_${dateKey}`,
          name: eventName,
          sport: 'ufc',
          event_date: fights[0].commence_time,
          status: 'upcoming',
          data_source: 'the-odds-api',
          last_synced_at: new Date().toISOString()
        }, { onConflict: 'external_id' })
        .select()
        .single();

      if (eventError) {
        console.error('Event upsert error:', eventError);
        continue;
      }
      results.events++;

      // Process each fight
      for (const fight of fights) {
        const fighter1Name = fight.home_team;
        const fighter2Name = fight.away_team;

        // Try to enrich fighter 1 with real stats
        let f1Stats: UFCFighterData | null = null;
        let f2Stats: UFCFighterData | null = null;
        
        if (rapidApiKey) {
          // Try primary API first
          f1Stats = await fetchFighterStats(fighter1Name, rapidApiKey);
          if (!f1Stats) {
            // Fallback to SportAPI
            f1Stats = await fetchFighterStatsFromSportAPI(fighter1Name, rapidApiKey);
          }
          
          f2Stats = await fetchFighterStats(fighter2Name, rapidApiKey);
          if (!f2Stats) {
            f2Stats = await fetchFighterStatsFromSportAPI(fighter2Name, rapidApiKey);
          }
        }

        // Upsert fighter 1 with enriched data
        const f1Record = f1Stats 
          ? `${f1Stats.wins}-${f1Stats.losses}${f1Stats.draws ? `-${f1Stats.draws}` : ''}`
          : null;
        
        const f1DataConfidence = f1Stats && (f1Stats.wins > 0 || f1Stats.losses > 0) ? 'HIGH' : 'LOW';
        const f1Streak = f1Stats 
          ? (f1Stats.win_streak || 0) - (f1Stats.loss_streak || 0)
          : 0;
        
        const { data: f1Data } = await supabase
          .from('fighters')
          .upsert({
            external_id: `fighter_${fighter1Name.toLowerCase().replace(/\s/g, '_')}`,
            name: fighter1Name,
            nickname: f1Stats?.nickname || null,
            sport: 'ufc',
            age: f1Stats?.age || null,
            height: f1Stats?.height || null,
            reach: f1Stats?.reach || null,
            stance: f1Stats?.stance || null,
            record: f1Record,
            wins_total: f1Stats?.wins || 0,
            wins_ko: f1Stats?.wins_by_ko || 0,
            wins_sub: f1Stats?.wins_by_sub || 0,
            wins_dec: f1Stats?.wins_by_dec || 0,
            losses_total: f1Stats?.losses || 0,
            losses_ko: f1Stats?.losses_by_ko || 0,
            losses_sub: f1Stats?.losses_by_sub || 0,
            losses_dec: f1Stats?.losses_by_dec || 0,
            streak: f1Streak,
            data_source: f1Stats ? 'rapidapi-ufc' : 'the-odds-api',
            data_confidence: f1DataConfidence,
            last_synced_at: new Date().toISOString()
          }, { onConflict: 'external_id' })
          .select()
          .single();

        // Upsert fighter 2 with enriched data
        const f2Record = f2Stats 
          ? `${f2Stats.wins}-${f2Stats.losses}${f2Stats.draws ? `-${f2Stats.draws}` : ''}`
          : null;
        
        const f2DataConfidence = f2Stats && (f2Stats.wins > 0 || f2Stats.losses > 0) ? 'HIGH' : 'LOW';
        const f2Streak = f2Stats 
          ? (f2Stats.win_streak || 0) - (f2Stats.loss_streak || 0)
          : 0;
        
        const { data: f2Data } = await supabase
          .from('fighters')
          .upsert({
            external_id: `fighter_${fighter2Name.toLowerCase().replace(/\s/g, '_')}`,
            name: fighter2Name,
            nickname: f2Stats?.nickname || null,
            sport: 'ufc',
            age: f2Stats?.age || null,
            height: f2Stats?.height || null,
            reach: f2Stats?.reach || null,
            stance: f2Stats?.stance || null,
            record: f2Record,
            wins_total: f2Stats?.wins || 0,
            wins_ko: f2Stats?.wins_by_ko || 0,
            wins_sub: f2Stats?.wins_by_sub || 0,
            wins_dec: f2Stats?.wins_by_dec || 0,
            losses_total: f2Stats?.losses || 0,
            losses_ko: f2Stats?.losses_by_ko || 0,
            losses_sub: f2Stats?.losses_by_sub || 0,
            losses_dec: f2Stats?.losses_by_dec || 0,
            streak: f2Streak,
            data_source: f2Stats ? 'rapidapi-ufc' : 'the-odds-api',
            data_confidence: f2DataConfidence,
            last_synced_at: new Date().toISOString()
          }, { onConflict: 'external_id' })
          .select()
          .single();

        if (f1Data) {
          results.fighters++;
          if (f1DataConfidence === 'HIGH') results.enriched++;
        }
        if (f2Data) {
          results.fighters++;
          if (f2DataConfidence === 'HIGH') results.enriched++;
        }

        // Upsert fight
        const { data: fightData, error: fightError } = await supabase
          .from('fights')
          .upsert({
            external_id: fight.id,
            event_id: eventData.id,
            fighter1_id: f1Data?.id,
            fighter2_id: f2Data?.id,
            fighter1_name: fighter1Name,
            fighter2_name: fighter2Name,
            status: 'scheduled',
            data_source: 'the-odds-api',
            last_synced_at: new Date().toISOString()
          }, { onConflict: 'external_id' })
          .select()
          .single();

        if (fightError) {
          console.error('Fight upsert error:', fightError);
          continue;
        }
        results.fights++;

        // Process odds from each bookmaker
        for (const bookmaker of fight.bookmakers) {
          const h2hMarket = bookmaker.markets.find(m => m.key === 'h2h');
          if (!h2hMarket) continue;

          const f1Odds = h2hMarket.outcomes.find(o => o.name === fighter1Name)?.price;
          const f2Odds = h2hMarket.outcomes.find(o => o.name === fighter2Name)?.price;

          if (f1Odds !== undefined && f2Odds !== undefined) {
            const { error: oddsError } = await supabase
              .from('odds')
              .upsert({
                fight_id: fightData.id,
                bookmaker: bookmaker.title,
                bookmaker_key: bookmaker.key,
                fighter1_odds: f1Odds,
                fighter2_odds: f2Odds,
                market_type: 'h2h',
                is_pinnacle: bookmaker.key === 'pinnacle',
                last_update: bookmaker.last_update,
                data_source: 'the-odds-api'
              }, { 
                onConflict: 'fight_id,bookmaker_key',
                ignoreDuplicates: false 
              });

            if (!oddsError) results.odds++;
          }
        }
      }
    }

    // Also fetch Boxing (without enrichment for now)
    const boxingResponse = await fetch(
      `https://api.the-odds-api.com/v4/sports/boxing_boxing/odds?apiKey=${oddsApiKey}&regions=us,eu,uk&markets=h2h&oddsFormat=american`
    );

    if (boxingResponse.ok) {
      const boxingEvents: OddsApiEvent[] = await boxingResponse.json();
      console.log(`Fetched ${boxingEvents.length} Boxing events from The Odds API`);
      
      for (const fight of boxingEvents) {
        const dateKey = fight.commence_time.split('T')[0];
        const eventName = `Boxing - ${dateKey}`;
        
        const { data: eventData } = await supabase
          .from('events')
          .upsert({
            external_id: `boxing_${dateKey}`,
            name: eventName,
            sport: 'boxing',
            event_date: fight.commence_time,
            status: 'upcoming',
            data_source: 'the-odds-api',
            last_synced_at: new Date().toISOString()
          }, { onConflict: 'external_id' })
          .select()
          .single();

        if (!eventData) continue;
        results.events++;

        const { data: f1Data } = await supabase
          .from('fighters')
          .upsert({
            external_id: `boxer_${fight.home_team.toLowerCase().replace(/\s/g, '_')}`,
            name: fight.home_team,
            sport: 'boxing',
            data_source: 'the-odds-api',
            data_confidence: 'LOW',
            last_synced_at: new Date().toISOString()
          }, { onConflict: 'external_id' })
          .select()
          .single();

        const { data: f2Data } = await supabase
          .from('fighters')
          .upsert({
            external_id: `boxer_${fight.away_team.toLowerCase().replace(/\s/g, '_')}`,
            name: fight.away_team,
            sport: 'boxing',
            data_source: 'the-odds-api',
            data_confidence: 'LOW',
            last_synced_at: new Date().toISOString()
          }, { onConflict: 'external_id' })
          .select()
          .single();

        const { data: fightData } = await supabase
          .from('fights')
          .upsert({
            external_id: fight.id,
            event_id: eventData.id,
            fighter1_id: f1Data?.id,
            fighter2_id: f2Data?.id,
            fighter1_name: fight.home_team,
            fighter2_name: fight.away_team,
            status: 'scheduled',
            data_source: 'the-odds-api',
            last_synced_at: new Date().toISOString()
          }, { onConflict: 'external_id' })
          .select()
          .single();

        if (fightData) {
          results.fights++;
          
          for (const bookmaker of fight.bookmakers) {
            const h2hMarket = bookmaker.markets.find(m => m.key === 'h2h');
            if (!h2hMarket) continue;

            const f1Odds = h2hMarket.outcomes.find(o => o.name === fight.home_team)?.price;
            const f2Odds = h2hMarket.outcomes.find(o => o.name === fight.away_team)?.price;

            if (f1Odds !== undefined && f2Odds !== undefined) {
              await supabase
                .from('odds')
                .upsert({
                  fight_id: fightData.id,
                  bookmaker: bookmaker.title,
                  bookmaker_key: bookmaker.key,
                  fighter1_odds: f1Odds,
                  fighter2_odds: f2Odds,
                  market_type: 'h2h',
                  is_pinnacle: bookmaker.key === 'pinnacle',
                  last_update: bookmaker.last_update,
                  data_source: 'the-odds-api'
                }, { 
                  onConflict: 'fight_id,bookmaker_key',
                  ignoreDuplicates: false 
                });
              results.odds++;
            }
          }
        }
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `🟢 Sync completed - ${results.enriched} fighters enriched with real stats`,
        timestamp: new Date().toISOString(),
        results
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('Sync error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : String(error)
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});