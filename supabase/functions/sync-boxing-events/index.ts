import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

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

    console.log('Fetching boxing events from The Odds API...');

    // Fetch boxing events
    const eventsResponse = await fetch(
      `https://api.the-odds-api.com/v4/sports/boxing_boxing/events?apiKey=${oddsApiKey}`
    );

    if (!eventsResponse.ok) {
      const error = await eventsResponse.text();
      throw new Error(`Odds API error: ${error}`);
    }

    const events = await eventsResponse.json();
    console.log(`Found ${events.length} boxing events`);

    let eventsCreated = 0;
    let fightsCreated = 0;
    let oddsCreated = 0;

    for (const event of events) {
      // Create or update event
      const eventDate = event.commence_time ? new Date(event.commence_time) : new Date();
      const eventName = `Boxing ${eventDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;

      const { data: existingEvent } = await supabase
        .from('events')
        .select('id')
        .eq('external_id', event.id)
        .single();

      let eventId: string;

      if (existingEvent) {
        eventId = existingEvent.id;
      } else {
        const { data: newEvent, error: eventError } = await supabase
          .from('events')
          .insert({
            external_id: event.id,
            name: eventName,
            sport: 'boxing',
            event_date: event.commence_time,
            data_source: 'the-odds-api',
            status: 'upcoming',
            last_synced_at: new Date().toISOString(),
          })
          .select('id')
          .single();

        if (eventError) {
          console.error('Error creating event:', eventError);
          continue;
        }
        eventId = newEvent.id;
        eventsCreated++;
      }

      // Get fighters from the event
      const homeTeam = event.home_team;
      const awayTeam = event.away_team;

      // Create or get fighters
      const createOrGetFighter = async (name: string) => {
        const { data: existing } = await supabase
          .from('fighters')
          .select('id')
          .eq('name', name)
          .eq('sport', 'boxing')
          .single();

        if (existing) return existing.id;

        const { data: newFighter, error } = await supabase
          .from('fighters')
          .insert({
            name,
            sport: 'boxing',
            data_source: 'the-odds-api',
            data_confidence: 'LOW',
          })
          .select('id')
          .single();

        if (error) {
          console.error('Error creating fighter:', error);
          return null;
        }
        return newFighter.id;
      };

      const fighter1Id = await createOrGetFighter(homeTeam);
      const fighter2Id = await createOrGetFighter(awayTeam);

      if (!fighter1Id || !fighter2Id) continue;

      // Create fight
      const { data: existingFight } = await supabase
        .from('fights')
        .select('id')
        .eq('external_id', event.id)
        .single();

      let fightId: string;

      if (existingFight) {
        fightId = existingFight.id;
      } else {
        const { data: newFight, error: fightError } = await supabase
          .from('fights')
          .insert({
            external_id: event.id,
            event_id: eventId,
            fighter1_id: fighter1Id,
            fighter2_id: fighter2Id,
            fighter1_name: homeTeam,
            fighter2_name: awayTeam,
            status: 'scheduled',
            data_source: 'the-odds-api',
            last_synced_at: new Date().toISOString(),
          })
          .select('id')
          .single();

        if (fightError) {
          console.error('Error creating fight:', fightError);
          continue;
        }
        fightId = newFight.id;
        fightsCreated++;
      }

      // Fetch odds for this event
      try {
        const oddsResponse = await fetch(
          `https://api.the-odds-api.com/v4/sports/boxing_boxing/events/${event.id}/odds?apiKey=${oddsApiKey}&regions=us,eu&markets=h2h&oddsFormat=american`
        );

        if (oddsResponse.ok) {
          const oddsData = await oddsResponse.json();
          
          for (const bookmaker of oddsData.bookmakers || []) {
            const h2hMarket = bookmaker.markets?.find((m: any) => m.key === 'h2h');
            if (!h2hMarket) continue;

            const fighter1Outcome = h2hMarket.outcomes?.find((o: any) => o.name === homeTeam);
            const fighter2Outcome = h2hMarket.outcomes?.find((o: any) => o.name === awayTeam);

            if (!fighter1Outcome || !fighter2Outcome) continue;

            // Delete old odds for this fight/bookmaker
            await supabase
              .from('odds')
              .delete()
              .eq('fight_id', fightId)
              .eq('bookmaker', bookmaker.title);

            // Insert new odds
            const { error: oddsError } = await supabase
              .from('odds')
              .insert({
                fight_id: fightId,
                bookmaker: bookmaker.title,
                bookmaker_key: bookmaker.key,
                fighter1_odds: fighter1Outcome.price,
                fighter2_odds: fighter2Outcome.price,
                market_type: 'h2h',
                is_pinnacle: bookmaker.key === 'pinnacle',
                data_source: 'the-odds-api',
                last_update: bookmaker.last_update,
              });

            if (!oddsError) oddsCreated++;
          }
        }
      } catch (oddsError) {
        console.error('Error fetching odds:', oddsError);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        eventsCreated,
        fightsCreated,
        oddsCreated,
        totalEvents: events.length,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Sync error:', message);
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
