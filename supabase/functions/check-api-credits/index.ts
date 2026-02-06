import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ApiStatus {
  name: string;
  used: number;
  limit: number;
  remaining: number;
  percentUsed: number;
  resetDate?: string;
  status: 'ok' | 'warning' | 'critical' | 'unknown';
}

const WARNING_THRESHOLD = 70;
const CRITICAL_THRESHOLD = 90;

function getStatus(percentUsed: number): ApiStatus['status'] {
  if (percentUsed >= CRITICAL_THRESHOLD) return 'critical';
  if (percentUsed >= WARNING_THRESHOLD) return 'warning';
  return 'ok';
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const apis: ApiStatus[] = [];

    // 1. Check The Odds API
    const oddsApiKey = Deno.env.get('THE_ODDS_API_KEY');
    if (oddsApiKey) {
      try {
        // The Odds API returns remaining requests in headers
        const oddsRes = await fetch(
          `https://api.the-odds-api.com/v4/sports/?apiKey=${oddsApiKey}`
        );
        
        const remainingRequests = parseInt(oddsRes.headers.get('x-requests-remaining') || '0');
        const usedRequests = parseInt(oddsRes.headers.get('x-requests-used') || '0');
        const totalRequests = remainingRequests + usedRequests;
        const percentUsed = totalRequests > 0 ? (usedRequests / totalRequests) * 100 : 0;

        apis.push({
          name: 'The Odds API',
          used: usedRequests,
          limit: totalRequests,
          remaining: remainingRequests,
          percentUsed,
          resetDate: 'Mensual',
          status: getStatus(percentUsed),
        });

        console.log(`The Odds API: ${remainingRequests} remaining of ${totalRequests}`);
      } catch (err) {
        console.error('Error checking The Odds API:', err);
        apis.push({
          name: 'The Odds API',
          used: 0,
          limit: 0,
          remaining: 0,
          percentUsed: 0,
          status: 'unknown',
        });
      }
    }

    // 2. Check RapidAPI (MMA Stats)
    const rapidApiKey = Deno.env.get('RAPIDAPI_KEY');
    if (rapidApiKey) {
      try {
        // RapidAPI returns usage info in headers
        const rapidRes = await fetch(
          'https://mma-stats.p.rapidapi.com/fighters?page=1&limit=1',
          {
            headers: {
              'X-RapidAPI-Key': rapidApiKey,
              'X-RapidAPI-Host': 'mma-stats.p.rapidapi.com',
            },
          }
        );

        // RapidAPI headers for quota
        const remaining = parseInt(rapidRes.headers.get('x-ratelimit-requests-remaining') || '0');
        const limit = parseInt(rapidRes.headers.get('x-ratelimit-requests-limit') || '500');
        const used = limit - remaining;
        const percentUsed = limit > 0 ? (used / limit) * 100 : 0;
        const resetTimestamp = rapidRes.headers.get('x-ratelimit-requests-reset');
        
        let resetDate: string | undefined;
        if (resetTimestamp) {
          const resetMs = parseInt(resetTimestamp) * 1000;
          resetDate = new Date(resetMs).toLocaleDateString();
        }

        apis.push({
          name: 'RapidAPI MMA Stats',
          used,
          limit,
          remaining,
          percentUsed,
          resetDate: resetDate || 'Diario',
          status: getStatus(percentUsed),
        });

        console.log(`RapidAPI: ${remaining} remaining of ${limit}`);
      } catch (err) {
        console.error('Error checking RapidAPI:', err);
        apis.push({
          name: 'RapidAPI MMA Stats',
          used: 0,
          limit: 0,
          remaining: 0,
          percentUsed: 0,
          status: 'unknown',
        });
      }
    }

    // 3. Check Balldontlie API
    const balldontlieKey = Deno.env.get('BALLDONTLIE_API_KEY');
    if (balldontlieKey) {
      try {
        const bdlRes = await fetch(
          'https://api.balldontlie.io/mma/v1/fighters?per_page=1',
          {
            headers: {
              'Authorization': balldontlieKey,
            },
          }
        );

        // Balldontlie rate limit headers
        const remaining = parseInt(bdlRes.headers.get('x-ratelimit-remaining') || '0');
        const limit = parseInt(bdlRes.headers.get('x-ratelimit-limit') || '60');
        const used = limit - remaining;
        const percentUsed = limit > 0 ? (used / limit) * 100 : 0;
        const resetHeader = bdlRes.headers.get('x-ratelimit-reset');
        
        let resetDate: string | undefined;
        if (resetHeader) {
          resetDate = new Date(parseInt(resetHeader) * 1000).toLocaleTimeString();
        }

        apis.push({
          name: 'Balldontlie MMA',
          used,
          limit,
          remaining,
          percentUsed,
          resetDate: resetDate || 'Por minuto (5 req/min)',
          status: getStatus(percentUsed),
        });

        console.log(`Balldontlie: ${remaining} remaining of ${limit}`);
      } catch (err) {
        console.error('Error checking Balldontlie:', err);
        apis.push({
          name: 'Balldontlie MMA',
          used: 0,
          limit: 0,
          remaining: 0,
          percentUsed: 0,
          status: 'unknown',
        });
      }
    }

    // 4. Check API-Sports (MMA)
    const apiSportsKey = Deno.env.get('API_SPORTS_KEY');
    if (apiSportsKey) {
      try {
        const apisportsRes = await fetch(
          'https://v1.mma.api-sports.io/status',
          {
            headers: {
              'x-apisports-key': apiSportsKey,
            },
          }
        );

        const data = await apisportsRes.json();
        const account = data.response?.account || {};
        const requests = account.requests || {};
        
        const used = requests.current || 0;
        const limit = requests.limit_day || 100;
        const remaining = limit - used;
        const percentUsed = limit > 0 ? (used / limit) * 100 : 0;

        apis.push({
          name: 'API-Sports MMA',
          used,
          limit,
          remaining,
          percentUsed,
          resetDate: 'Diario',
          status: getStatus(percentUsed),
        });

        console.log(`API-Sports: ${remaining} remaining of ${limit}`);
      } catch (err) {
        console.error('Error checking API-Sports:', err);
        apis.push({
          name: 'API-Sports MMA',
          used: 0,
          limit: 0,
          remaining: 0,
          percentUsed: 0,
          status: 'unknown',
        });
      }
    }
    if (apis.length === 0) {
      apis.push({
        name: 'Sin APIs configuradas',
        used: 0,
        limit: 0,
        remaining: 0,
        percentUsed: 0,
        status: 'unknown',
      });
    }

    return new Response(
      JSON.stringify({ 
        apis,
        checkedAt: new Date().toISOString(),
        hasWarnings: apis.some(a => a.status === 'warning'),
        hasCritical: apis.some(a => a.status === 'critical'),
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Error in check-api-credits:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
