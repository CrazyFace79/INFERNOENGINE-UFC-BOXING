const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const results: Record<string, { success: boolean; message: string; data?: unknown }> = {};

  // Test 1: The Odds API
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

  // Test 2: RapidAPI - MMA Fighter Stats (same endpoint used by enrich-fighters)
  try {
    const rapidApiKey = Deno.env.get('RAPIDAPI_KEY');
    if (!rapidApiKey) {
      results.rapidApiMma = { success: false, message: 'RAPIDAPI_KEY not configured' };
    } else {
      // Use the actual endpoint from enrich-fighters: mma-fighter-stats.p.rapidapi.com
      const mmaResponse = await fetch(
        'https://mma-fighter-stats.p.rapidapi.com/fighter?name=Conor+McGregor',
        {
          method: 'GET',
          headers: {
            'x-rapidapi-host': 'mma-fighter-stats.p.rapidapi.com',
            'x-rapidapi-key': rapidApiKey,
          }
        }
      );
      
      if (mmaResponse.ok) {
        const mmaData = await mmaResponse.json();
        results.rapidApiMma = { 
          success: true, 
          message: `✅ RapidAPI MMA Stats funciona!`,
          data: { name: mmaData?.name, record: mmaData?.record }
        };
      } else {
        const errorText = await mmaResponse.text();
        results.rapidApiMma = { 
          success: false, 
          message: `❌ RapidAPI MMA error ${mmaResponse.status}: ${errorText.slice(0, 200)}` 
        };
      }
    }
  } catch (error: unknown) {
    results.rapidApiMma = { success: false, message: `❌ Exception: ${error instanceof Error ? error.message : String(error)}` };
  }

  // Test 3: API-Sports MMA (primary enrichment source)
  try {
    const apiSportsKey = Deno.env.get('API_SPORTS_KEY');
    if (!apiSportsKey) {
      results.apiSports = { success: false, message: 'API_SPORTS_KEY not configured' };
    } else {
      const response = await fetch(
        'https://v1.mma.api-sports.io/fighters?search=McGregor',
        {
          method: 'GET',
          headers: {
            'x-rapidapi-host': 'v1.mma.api-sports.io',
            'x-apisports-key': apiSportsKey,
          }
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        const count = data.response?.length || 0;
        results.apiSports = { 
          success: true, 
          message: `✅ API-Sports MMA funciona! ${count} resultados`,
          data: { resultCount: count }
        };
      } else {
        const errorText = await response.text();
        results.apiSports = { 
          success: false, 
          message: `❌ API-Sports error ${response.status}: ${errorText.slice(0, 200)}` 
        };
      }
    }
  } catch (error: unknown) {
    results.apiSports = { success: false, message: `❌ Exception: ${error instanceof Error ? error.message : String(error)}` };
  }

  // Test 4: RapidAPI Odds API (additional odds source)
  try {
    const rapidApiKey = Deno.env.get('RAPIDAPI_KEY');
    if (!rapidApiKey) {
      results.rapidApiOdds = { success: false, message: 'RAPIDAPI_KEY not configured' };
    } else {
      const oddsResponse = await fetch(
        'https://odds-api1.p.rapidapi.com/scores?fixtureId=id1200255561449537',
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
        const sportCount = Array.isArray(oddsData) ? oddsData.length : 0;
        results.rapidApiOdds = { 
          success: true, 
          message: `✅ RapidAPI Odds funciona! ${sportCount} deportes disponibles`,
          data: { sportCount }
        };
      } else {
        const errorText = await oddsResponse.text();
        results.rapidApiOdds = { 
          success: false, 
          message: `❌ RapidAPI Odds error ${oddsResponse.status}: ${errorText.slice(0, 200)}` 
        };
      }
    }
  } catch (error: unknown) {
    results.rapidApiOdds = { success: false, message: `❌ Exception: ${error instanceof Error ? error.message : String(error)}` };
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
