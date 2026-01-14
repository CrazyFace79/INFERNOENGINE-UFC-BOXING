import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const results: Record<string, { success: boolean; message: string; data?: unknown }> = {};

  // Test 1: The Odds API (official endpoint)
  try {
    const oddsApiKey = Deno.env.get('THE_ODDS_API_KEY');
    if (!oddsApiKey) {
      results.theOddsApi = { success: false, message: 'THE_ODDS_API_KEY not configured' };
    } else {
      const oddsResponse = await fetch(
        `https://api.the-odds-api.com/v4/sports/mma_mixed_martial_arts/odds?apiKey=${oddsApiKey}&regions=us,eu&markets=h2h&oddsFormat=american`,
        { method: 'GET' }
      );
      
      if (oddsResponse.ok) {
        const oddsData = await oddsResponse.json();
        results.theOddsApi = { 
          success: true, 
          message: `✅ The Odds API funciona! ${oddsData.length} eventos MMA encontrados`,
          data: { eventCount: oddsData.length, sample: oddsData.slice(0, 2) }
        };
      } else {
        const errorText = await oddsResponse.text();
        results.theOddsApi = { 
          success: false, 
          message: `❌ Error ${oddsResponse.status}: ${errorText}` 
        };
      }
    }
  } catch (error: unknown) {
    results.theOddsApi = { success: false, message: `❌ Exception: ${error instanceof Error ? error.message : String(error)}` };
  }

  // Test 2: RapidAPI - MMA Stats API
  try {
    const rapidApiKey = Deno.env.get('RAPIDAPI_KEY');
    if (!rapidApiKey) {
      results.rapidApiMma = { success: false, message: 'RAPIDAPI_KEY not configured' };
    } else {
      // Test with UFC API on RapidAPI
      const mmaResponse = await fetch(
        'https://mma-stats.p.rapidapi.com/fighters?page=1&limit=5',
        {
          method: 'GET',
          headers: {
            'x-rapidapi-host': 'mma-stats.p.rapidapi.com',
            'x-rapidapi-key': rapidApiKey,
          }
        }
      );
      
      if (mmaResponse.ok) {
        const mmaData = await mmaResponse.json();
        results.rapidApiMma = { 
          success: true, 
          message: `✅ RapidAPI MMA Stats funciona!`,
          data: mmaData
        };
      } else {
        // Try alternate UFC API
        const altResponse = await fetch(
          'https://ufc-live-data.p.rapidapi.com/fighters',
          {
            method: 'GET',
            headers: {
              'x-rapidapi-host': 'ufc-live-data.p.rapidapi.com',
              'x-rapidapi-key': rapidApiKey,
            }
          }
        );
        
        if (altResponse.ok) {
          const altData = await altResponse.json();
          results.rapidApiMma = { 
            success: true, 
            message: `✅ UFC Live Data API funciona!`,
            data: altData
          };
        } else {
          const errorText = await mmaResponse.text();
          results.rapidApiMma = { 
            success: false, 
            message: `❌ MMA APIs no disponibles: ${errorText.slice(0, 200)}` 
          };
        }
      }
    }
  } catch (error: unknown) {
    results.rapidApiMma = { success: false, message: `❌ Exception: ${error instanceof Error ? error.message : String(error)}` };
  }

  // Test 3: RapidAPI - SportAPI for general sports data
  try {
    const rapidApiKey = Deno.env.get('RAPIDAPI_KEY');
    if (!rapidApiKey) {
      results.sportApi = { success: false, message: 'RAPIDAPI_KEY not configured' };
    } else {
      const sportResponse = await fetch(
        'https://sportapi7.p.rapidapi.com/api/v1/sport/mma/events/live',
        {
          method: 'GET',
          headers: {
            'x-rapidapi-host': 'sportapi7.p.rapidapi.com',
            'x-rapidapi-key': rapidApiKey,
          }
        }
      );
      
      if (sportResponse.ok) {
        const sportData = await sportResponse.json();
        results.sportApi = { 
          success: true, 
          message: `✅ SportAPI funciona!`,
          data: sportData
        };
      } else {
        const errorText = await sportResponse.text();
        results.sportApi = { 
          success: false, 
          message: `❌ SportAPI error: ${sportResponse.status}` 
        };
      }
    }
  } catch (error: unknown) {
    results.sportApi = { success: false, message: `❌ Exception: ${error instanceof Error ? error.message : String(error)}` };
  }

  // Test 4: RapidAPI Odds API
  try {
    const rapidApiKey = Deno.env.get('RAPIDAPI_KEY');
    if (!rapidApiKey) {
      results.rapidOddsApi = { success: false, message: 'RAPIDAPI_KEY not configured' };
    } else {
      const oddsResponse = await fetch(
        'https://odds-api1.p.rapidapi.com/sports',
        {
          method: 'GET',
          headers: {
            'x-rapidapi-host': 'odds-api1.p.rapidapi.com',
            'x-rapidapi-key': rapidApiKey,
          }
        }
      );
      
      if (oddsResponse.ok) {
        const oddsData = await oddsResponse.json();
        results.rapidOddsApi = { 
          success: true, 
          message: `✅ RapidAPI Odds API funciona!`,
          data: oddsData
        };
      } else {
        results.rapidOddsApi = { 
          success: false, 
          message: `❌ RapidAPI Odds error: ${oddsResponse.status}` 
        };
      }
    }
  } catch (error: unknown) {
    results.rapidOddsApi = { success: false, message: `❌ Exception: ${error instanceof Error ? error.message : String(error)}` };
  }

  // Summary
  const allSuccess = Object.values(results).every(r => r.success);
  const anySuccess = Object.values(results).some(r => r.success);

  return new Response(
    JSON.stringify({
      status: allSuccess ? '🟢 ALL APIS WORKING' : anySuccess ? '🟡 PARTIAL SUCCESS' : '🔴 ALL FAILED',
      timestamp: new Date().toISOString(),
      results
    }, null, 2),
    { 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200 
    }
  );
});
