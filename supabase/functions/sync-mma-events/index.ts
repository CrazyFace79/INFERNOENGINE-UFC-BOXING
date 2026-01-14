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

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const oddsApiKey = Deno.env.get('THE_ODDS_API_KEY');

    if (!oddsApiKey) {
      throw new Error('THE_ODDS_API_KEY not configured');
    }

    const supabase = createClient(supabaseUrl, supabaseKey);
    const results = { events: 0, fights: 0, odds: 0, fighters: 0 };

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
        // Upsert fighters
        const fighter1Name = fight.home_team;
        const fighter2Name = fight.away_team;

        // Upsert fighter 1
        const { data: f1Data } = await supabase
          .from('fighters')
          .upsert({
            external_id: `fighter_${fighter1Name.toLowerCase().replace(/\s/g, '_')}`,
            name: fighter1Name,
            sport: 'ufc',
            data_source: 'the-odds-api',
            data_confidence: 'LOW',
            last_synced_at: new Date().toISOString()
          }, { onConflict: 'external_id' })
          .select()
          .single();

        // Upsert fighter 2
        const { data: f2Data } = await supabase
          .from('fighters')
          .upsert({
            external_id: `fighter_${fighter2Name.toLowerCase().replace(/\s/g, '_')}`,
            name: fighter2Name,
            sport: 'ufc',
            data_source: 'the-odds-api',
            data_confidence: 'LOW',
            last_synced_at: new Date().toISOString()
          }, { onConflict: 'external_id' })
          .select()
          .single();

        if (f1Data) results.fighters++;
        if (f2Data) results.fighters++;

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

    // Also fetch Boxing
    const boxingResponse = await fetch(
      `https://api.the-odds-api.com/v4/sports/boxing_boxing/odds?apiKey=${oddsApiKey}&regions=us,eu,uk&markets=h2h&oddsFormat=american`
    );

    if (boxingResponse.ok) {
      const boxingEvents: OddsApiEvent[] = await boxingResponse.json();
      console.log(`Fetched ${boxingEvents.length} Boxing events from The Odds API`);
      
      // Process boxing events similarly...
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

        // Process fighters and fight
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
        message: '🟢 Sync completed successfully',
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
