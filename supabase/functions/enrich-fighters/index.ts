import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// ============= TYPES =============

interface FighterStats {
  wins: number;
  losses: number;
  draws: number;
  wins_ko: number;
  wins_sub: number;
  wins_dec: number;
  losses_ko: number;
  losses_sub: number;
  losses_dec: number;
  streak: number;
  age: number | null;
  stance: string | null;
  height: string | null;
  reach: string | null;
  weight_class: string | null;
  record: string;
}

interface EnrichmentResult {
  stats: FighterStats | null;
  source: string;
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
}

// ============= API-SPORTS (PRIMARY SOURCE - 100 req/day free) =============

interface ApiSportsFighter {
  id?: number;
  name?: string;
  nickname?: string;
  wins?: { total?: number; knockouts?: number; submissions?: number; decisions?: number };
  losses?: { total?: number; knockouts?: number; submissions?: number; decisions?: number };
  draws?: { total?: number };
  height?: string;
  weight?: string;
  reach?: string;
  stance?: string;
  age?: number;
  category?: { name?: string };
  streak?: number;
}

interface ApiSportsResponse {
  response?: ApiSportsFighter[];
}

const apiSportsCache: Map<string, ApiSportsFighter | null> = new Map();

async function fetchApiSportsCareer(fighterId: number, apiKey: string): Promise<{
  wins: number; losses: number; draws: number;
  wins_ko: number; wins_sub: number; wins_dec: number;
  losses_ko: number; losses_sub: number; losses_dec: number;
} | null> {
  try {
    console.log(`[API-SPORTS] Fetching career for fighter ID: ${fighterId}`);
    
    const response = await fetch(`https://v1.mma.api-sports.io/fights?fighter=${fighterId}`, {
      headers: {
        'x-rapidapi-host': 'v1.mma.api-sports.io',
        'x-apisports-key': apiKey
      }
    });

    if (!response.ok) {
      console.log(`[API-SPORTS] Career error ${response.status} for ID ${fighterId}`);
      return null;
    }

    const data = await response.json();
    const fights = data.response || [];
    
    console.log(`[API-SPORTS] Got ${fights.length} fights for fighter ID ${fighterId}`);
    
    if (fights.length === 0) return null;
    
    let wins = 0, losses = 0, draws = 0;
    let wins_ko = 0, wins_sub = 0, wins_dec = 0;
    let losses_ko = 0, losses_sub = 0, losses_dec = 0;
    
    for (const fight of fights) {
      const winnerId = fight.winner?.id;
      const fighter1Id = fight.fighters?.first?.id;
      const fighter2Id = fight.fighters?.second?.id;
      const method = (fight.result?.method || '').toLowerCase();
      
      const isWinner = winnerId === fighterId;
      const isFighterInvolved = fighter1Id === fighterId || fighter2Id === fighterId;
      
      if (!isFighterInvolved) continue;
      
      if (winnerId === null || winnerId === 0) {
        draws++;
      } else if (isWinner) {
        wins++;
        if (method.includes('ko') || method.includes('tko')) wins_ko++;
        else if (method.includes('sub')) wins_sub++;
        else wins_dec++;
      } else {
        losses++;
        if (method.includes('ko') || method.includes('tko')) losses_ko++;
        else if (method.includes('sub')) losses_sub++;
        else losses_dec++;
      }
    }
    
    console.log(`[API-SPORTS] Calculated record: ${wins}-${losses}-${draws} (KO: ${wins_ko}, SUB: ${wins_sub})`);
    
    return { wins, losses, draws, wins_ko, wins_sub, wins_dec, losses_ko, losses_sub, losses_dec };
  } catch (error) {
    console.error(`[API-SPORTS] Career exception:`, error);
    return null;
  }
}

async function searchApiSports(fighterName: string, apiKey: string): Promise<EnrichmentResult> {
  const cacheKey = fighterName.toLowerCase().trim();
  
  if (apiSportsCache.has(cacheKey)) {
    const cached = apiSportsCache.get(cacheKey);
    if (cached) {
      console.log(`[API-SPORTS] Cache hit: ${fighterName}`);
      return { stats: parseApiSportsFighter(cached), source: 'api-sports', confidence: 'HIGH' };
    }
    return { stats: null, source: 'api-sports', confidence: 'LOW' };
  }

  try {
    console.log(`[API-SPORTS] Searching: ${fighterName}`);
    const encodedName = encodeURIComponent(fighterName);
    
    const response = await fetch(`https://v1.mma.api-sports.io/fighters?search=${encodedName}`, {
      headers: {
        'x-rapidapi-host': 'v1.mma.api-sports.io',
        'x-apisports-key': apiKey
      }
    });

    if (!response.ok) {
      console.log(`[API-SPORTS] Error ${response.status} for ${fighterName}`);
      apiSportsCache.set(cacheKey, null);
      return { stats: null, source: 'api-sports', confidence: 'LOW' };
    }

    const data: ApiSportsResponse = await response.json();
    const fighters = data.response || [];

    if (fighters.length === 0) {
      console.log(`[API-SPORTS] No results for ${fighterName}`);
      apiSportsCache.set(cacheKey, null);
      return { stats: null, source: 'api-sports', confidence: 'LOW' };
    }

    const normalizedSearch = fighterName.toLowerCase().trim();
    const match = fighters.find(f => 
      f.name?.toLowerCase().trim() === normalizedSearch ||
      f.name?.toLowerCase().includes(normalizedSearch) ||
      normalizedSearch.includes(f.name?.toLowerCase() || '')
    ) || fighters[0];

    console.log(`[API-SPORTS] Found: "${fighterName}" -> "${match.name}" (ID: ${match.id})`);
    
    if (match.id) {
      const stats = await fetchApiSportsCareer(match.id, apiKey);
      if (stats) {
        const enrichedMatch: ApiSportsFighter = {
          ...match,
          wins: { total: stats.wins, knockouts: stats.wins_ko, submissions: stats.wins_sub, decisions: stats.wins_dec },
          losses: { total: stats.losses, knockouts: stats.losses_ko, submissions: stats.losses_sub, decisions: stats.losses_dec },
          draws: { total: stats.draws }
        };
        apiSportsCache.set(cacheKey, enrichedMatch);
        return { stats: parseApiSportsFighter(enrichedMatch), source: 'api-sports', confidence: 'HIGH' };
      }
    }
    
    apiSportsCache.set(cacheKey, match);
    return { stats: parseApiSportsFighter(match), source: 'api-sports', confidence: 'MEDIUM' };

  } catch (error) {
    console.error(`[API-SPORTS] Exception for ${fighterName}:`, error);
    apiSportsCache.set(cacheKey, null);
    return { stats: null, source: 'api-sports', confidence: 'LOW' };
  }
}

function parseApiSportsFighter(fighter: ApiSportsFighter): FighterStats {
  const wins = fighter.wins?.total || 0;
  const losses = fighter.losses?.total || 0;
  const draws = fighter.draws?.total || 0;

  return {
    wins,
    losses,
    draws,
    wins_ko: fighter.wins?.knockouts || 0,
    wins_sub: fighter.wins?.submissions || 0,
    wins_dec: fighter.wins?.decisions || 0,
    losses_ko: fighter.losses?.knockouts || 0,
    losses_sub: fighter.losses?.submissions || 0,
    losses_dec: fighter.losses?.decisions || 0,
    streak: fighter.streak || 0,
    age: fighter.age || null,
    stance: fighter.stance || null,
    height: fighter.height || null,
    reach: fighter.reach || null,
    weight_class: fighter.category?.name || null,
    record: `${wins}-${losses}-${draws}`
  };
}

// ============= TAPOLOGY (RAPIDAPI) =============

interface TapologyFighter {
  name?: string;
  record?: string;
  wins?: number;
  losses?: number;
  draws?: number;
  height?: string;
  reach?: string;
  weight_class?: string;
  win_streak?: number;
  lose_streak?: number;
}

const tapologyCache: Map<string, TapologyFighter | null> = new Map();

async function searchTapology(fighterName: string, rapidApiKey: string): Promise<EnrichmentResult> {
  const cacheKey = fighterName.toLowerCase().trim();
  
  if (tapologyCache.has(cacheKey)) {
    const cached = tapologyCache.get(cacheKey);
    if (cached) {
      return { stats: parseTapologyFighter(cached), source: 'tapology', confidence: 'MEDIUM' };
    }
    return { stats: null, source: 'tapology', confidence: 'LOW' };
  }

  try {
    console.log(`[TAPOLOGY] Searching: ${fighterName}`);
    const encodedName = encodeURIComponent(fighterName);
    
    const response = await fetch(`https://mma-fighter-stats.p.rapidapi.com/fighter?name=${encodedName}`, {
      headers: {
        'x-rapidapi-host': 'mma-fighter-stats.p.rapidapi.com',
        'x-rapidapi-key': rapidApiKey
      }
    });

    if (!response.ok) {
      console.log(`[TAPOLOGY] Error ${response.status} for ${fighterName}`);
      tapologyCache.set(cacheKey, null);
      return { stats: null, source: 'tapology', confidence: 'LOW' };
    }

    const data = await response.json();
    
    if (!data || (!data.name && !data.record)) {
      tapologyCache.set(cacheKey, null);
      return { stats: null, source: 'tapology', confidence: 'LOW' };
    }

    console.log(`[TAPOLOGY] Found: "${fighterName}" -> "${data.name}"`);
    tapologyCache.set(cacheKey, data);
    
    return { stats: parseTapologyFighter(data), source: 'tapology', confidence: 'MEDIUM' };

  } catch (error) {
    console.error(`[TAPOLOGY] Exception for ${fighterName}:`, error);
    tapologyCache.set(cacheKey, null);
    return { stats: null, source: 'tapology', confidence: 'LOW' };
  }
}

function parseTapologyFighter(fighter: TapologyFighter): FighterStats {
  let wins = 0, losses = 0, draws = 0;
  if (fighter.record) {
    const parts = fighter.record.split('-').map(p => parseInt(p, 10) || 0);
    wins = parts[0] || 0;
    losses = parts[1] || 0;
    draws = parts[2] || 0;
  } else {
    wins = fighter.wins || 0;
    losses = fighter.losses || 0;
    draws = fighter.draws || 0;
  }

  const streak = (fighter.win_streak || 0) > 0 
    ? fighter.win_streak || 0 
    : -(fighter.lose_streak || 0);

  return {
    wins, losses, draws,
    wins_ko: 0, wins_sub: 0, wins_dec: 0,
    losses_ko: 0, losses_sub: 0, losses_dec: 0,
    streak,
    age: null,
    stance: null,
    height: fighter.height || null,
    reach: fighter.reach || null,
    weight_class: fighter.weight_class || null,
    record: `${wins}-${losses}-${draws}`
  };
}

// ============= CASCADING ENRICHMENT (NO FAKE DATA) =============

export async function enrichFighter(
  fighterName: string,
  apiSportsKey: string | undefined,
  rapidApiKey: string | undefined
): Promise<EnrichmentResult> {
  console.log(`\n[ENRICH] Starting cascade for: ${fighterName}`);

  // 1. API-Sports (best data)
  if (apiSportsKey) {
    const result = await searchApiSports(fighterName, apiSportsKey);
    if (result.stats && (result.stats.wins + result.stats.losses) > 0) {
      console.log(`[ENRICH] ✓ API-Sports success for ${fighterName}: ${result.stats.record}`);
      return result;
    }
  }

  // 2. Tapology via RapidAPI
  if (rapidApiKey) {
    const result = await searchTapology(fighterName, rapidApiKey);
    if (result.stats && (result.stats.wins + result.stats.losses) > 0) {
      console.log(`[ENRICH] ✓ Tapology success for ${fighterName}: ${result.stats.record}`);
      return result;
    }
  }

  // 3. NO FAKE FALLBACK — return null, keep fighter as LOW confidence
  console.log(`[ENRICH] ✗ All sources failed for ${fighterName} — NO FAKE DATA GENERATED`);
  return { stats: null, source: 'none', confidence: 'LOW' };
}

// ============= MAIN HANDLER =============

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  console.log('[ENRICH-FIGHTERS] Starting batch enrichment...');

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const apiSportsKey = Deno.env.get('API_SPORTS_KEY');
    const rapidApiKey = Deno.env.get('RAPIDAPI_KEY');

    if (!apiSportsKey && !rapidApiKey) {
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'No enrichment API keys configured (API_SPORTS_KEY or RAPIDAPI_KEY required)' 
      }), { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, 
        status: 400 
      });
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    let fighterIds: string[] | null = null;
    let limit = 50;
    
    try {
      const body = await req.json();
      fighterIds = body.fighterIds || null;
      limit = body.limit || 50;
    } catch {
      // No body
    }

    // Get fighters that need enrichment (LOW confidence OR odds-derived fake data)
    let query = supabase
      .from('fighters')
      .select('id, name, data_confidence, data_source')
      .or('data_confidence.eq.LOW,data_source.eq.odds-derived,data_source.eq.the-odds-api')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (fighterIds && fighterIds.length > 0) {
      query = supabase
        .from('fighters')
        .select('id, name, data_confidence, data_source')
        .in('id', fighterIds);
    }

    const { data: fighters, error: fetchError } = await query;

    if (fetchError) {
      console.error('[ENRICH-FIGHTERS] Fetch error:', fetchError);
      return new Response(JSON.stringify({ success: false, error: fetchError.message }), { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, 
        status: 500 
      });
    }

    if (!fighters || fighters.length === 0) {
      console.log('[ENRICH-FIGHTERS] No fighters need enrichment');
      return new Response(JSON.stringify({ 
        success: true, message: 'No fighters need enrichment', enriched: 0, total: 0 
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    console.log(`[ENRICH-FIGHTERS] Processing ${fighters.length} fighters...`);

    const results = {
      total: fighters.length,
      enriched: 0,
      api_sports: 0,
      tapology: 0,
      no_data: 0,
      details: [] as Array<{ name: string; source: string; success: boolean }>
    };

    for (const fighter of fighters) {
      const enrichment = await enrichFighter(fighter.name, apiSportsKey, rapidApiKey);
      
      if (enrichment.stats && (enrichment.stats.wins + enrichment.stats.losses) > 0) {
        const { error: updateError } = await supabase
          .from('fighters')
          .update({
            wins_total: enrichment.stats.wins,
            losses_total: enrichment.stats.losses,
            wins_ko: enrichment.stats.wins_ko,
            wins_sub: enrichment.stats.wins_sub,
            wins_dec: enrichment.stats.wins_dec,
            losses_ko: enrichment.stats.losses_ko,
            losses_sub: enrichment.stats.losses_sub,
            losses_dec: enrichment.stats.losses_dec,
            streak: enrichment.stats.streak,
            age: enrichment.stats.age,
            stance: enrichment.stats.stance,
            record: enrichment.stats.record,
            data_source: enrichment.source,
            data_confidence: enrichment.confidence,
            last_synced_at: new Date().toISOString()
          })
          .eq('id', fighter.id);

        if (!updateError) {
          results.enriched++;
          if (enrichment.source === 'api-sports') results.api_sports++;
          if (enrichment.source === 'tapology') results.tapology++;
          results.details.push({ name: fighter.name, source: enrichment.source, success: true });
        } else {
          console.error(`[ENRICH-FIGHTERS] Update error for ${fighter.name}:`, updateError);
          results.details.push({ name: fighter.name, source: enrichment.source, success: false });
        }
      } else {
        // NO FAKE DATA — just mark as genuinely unknown
        console.log(`[ENRICH-FIGHTERS] ✗ No real data found for ${fighter.name} — keeping as LOW`);
        results.no_data++;
        results.details.push({ name: fighter.name, source: 'none', success: false });
      }

      // Rate limiting
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log(`[ENRICH-FIGHTERS] Complete: ${results.enriched}/${results.total} enriched, ${results.no_data} no data`);

    return new Response(JSON.stringify({ success: true, ...results }), { 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
    });

  } catch (error) {
    console.error('[ENRICH-FIGHTERS] Fatal error:', error);
    return new Response(JSON.stringify({ 
      success: false, error: error instanceof Error ? error.message : 'Unknown error' 
    }), { 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 
    });
  }
});
