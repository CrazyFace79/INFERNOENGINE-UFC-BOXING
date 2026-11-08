// @ts-ignore
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';
import { handleError } from '../_shared/errorHandling.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { eventId } = await req.json();
    if (!eventId) {
      throw new Error("eventId is required.");
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    // 1. Fetch the base event data
    const { data: event, error: eventError } = await supabase
      .from('upcoming_events')
      .select('*')
      .eq('event_id', eventId)
      .single();

    if (eventError) throw eventError;

    // 2. Placeholder for enrichment logic
    // In a real app, you would fetch:
    // - Detailed stats for each competitor
    // - Head-to-head history
    // - Recent form (last 5 fights/matches)
    // - Injury reports from another source/table
    // - News/sentiment analysis

    const enrichedData = {
      ...event,
      form: {
        a: ['W', 'W', 'L', 'W', 'W'],
        b: ['W', 'W', 'W', 'L', 'W'],
      },
      injuries: [],
      head_to_head: { wins_a: 1, wins_b: 0, draws: 0 },
      recent_news: "Tension high at the final press conference.",
    };

    return new Response(JSON.stringify(enrichedData), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    return handleError(error, 'enrich-event-data');
  }
});