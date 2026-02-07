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
    
    // Try the fights endpoint to calculate record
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
    
    // Calculate record from fights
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
    
    // Step 1: Search for fighter to get ID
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

    // Find best match
    const normalizedSearch = fighterName.toLowerCase().trim();
    const match = fighters.find(f => 
      f.name?.toLowerCase().trim() === normalizedSearch ||
      f.name?.toLowerCase().includes(normalizedSearch) ||
      normalizedSearch.includes(f.name?.toLowerCase() || '')
    ) || fighters[0];

    console.log(`[API-SPORTS] Found: "${fighterName}" -> "${match.name}" (ID: ${match.id})`);
    
    // Step 2: Fetch detailed career data using fighter ID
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
    
    // Fallback to basic data if stats fetch fails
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

// ============= TAPOLOGY (RAPIDAPI - Already have key) =============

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
      console.log(`[TAPOLOGY] Cache hit: ${fighterName}`);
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
      console.log(`[TAPOLOGY] No results for ${fighterName}`);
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
  // Parse record string like "22-3-0"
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
    wins,
    losses,
    draws,
    wins_ko: 0, // Tapology doesn't provide breakdown
    wins_sub: 0,
    wins_dec: 0,
    losses_ko: 0,
    losses_sub: 0,
    losses_dec: 0,
    streak,
    age: null,
    stance: null,
    height: fighter.height || null,
    reach: fighter.reach || null,
    weight_class: fighter.weight_class || null,
    record: `${wins}-${losses}-${draws}`
  };
}

// ============= SHERDOG VIA APIFY (PAY-PER-USE FALLBACK) =============
// Note: Apify requires setup but provides comprehensive data

const sherdogCache: Map<string, FighterStats | null> = new Map();

async function searchSherdog(_fighterName: string): Promise<EnrichmentResult> {
  // Placeholder for Apify Sherdog integration
  // To enable: Add APIFY_TOKEN secret and uncomment the fetch logic
  // Cost: ~$1 per 1000 requests
  
  console.log(`[SHERDOG] Apify integration not configured (add APIFY_TOKEN to enable)`);
  return { stats: null, source: 'sherdog', confidence: 'LOW' };
  
  /*
  const cacheKey = fighterName.toLowerCase().trim();
  if (sherdogCache.has(cacheKey)) {
    const cached = sherdogCache.get(cacheKey);
    return { stats: cached, source: 'sherdog', confidence: cached ? 'HIGH' : 'LOW' };
  }

  try {
    const apifyToken = Deno.env.get('APIFY_TOKEN');
    if (!apifyToken) {
      return { stats: null, source: 'sherdog', confidence: 'LOW' };
    }

    // Run Apify actor for Sherdog scraping
    const runResponse = await fetch(
      `https://api.apify.com/v2/acts/sherdog-scraper/runs?token=${apifyToken}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fighterName })
      }
    );

    // Parse response and cache
    // ... (implementation details)
    
  } catch (error) {
    console.error(`[SHERDOG] Exception:`, error);
    return { stats: null, source: 'sherdog', confidence: 'LOW' };
  }
  */
}

// ============= CASCADING ENRICHMENT LOGIC =============

export async function enrichFighter(
  fighterName: string,
  apiSportsKey: string | undefined,
  rapidApiKey: string | undefined
): Promise<EnrichmentResult> {
  console.log(`\n[ENRICH] Starting cascade for: ${fighterName}`);

  // 1. Try API-Sports first (best data, 100 req/day)
  if (apiSportsKey) {
    const result = await searchApiSports(fighterName, apiSportsKey);
    if (result.stats) {
      console.log(`[ENRICH] ✓ API-Sports success for ${fighterName}`);
      return result;
    }
  }

  // 2. Try Tapology via RapidAPI (already have key)
  if (rapidApiKey) {
    const result = await searchTapology(fighterName, rapidApiKey);
    if (result.stats) {
      console.log(`[ENRICH] ✓ Tapology success for ${fighterName}`);
      return result;
    }
  }

  // 3. Try Sherdog via Apify (pay-per-use fallback)
  const sherdogResult = await searchSherdog(fighterName);
  if (sherdogResult.stats) {
    console.log(`[ENRICH] ✓ Sherdog success for ${fighterName}`);
    return sherdogResult;
  }

  console.log(`[ENRICH] ✗ All sources failed for ${fighterName} — will use odds-based fallback`);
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
      console.log('[ENRICH-FIGHTERS] No API keys configured');
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'No enrichment API keys configured (API_SPORTS_KEY or RAPIDAPI_KEY required)' 
      }), { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, 
        status: 400 
      });
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Parse request body
    let fighterIds: string[] | null = null;
    let limit = 50; // Default batch size
    
    try {
      const body = await req.json();
      fighterIds = body.fighterIds || null;
      limit = body.limit || 50;
    } catch {
      // No body, process all LOW confidence fighters
    }

    // Get fighters that need enrichment
    let query = supabase
      .from('fighters')
      .select('id, name, data_confidence, data_source')
      .eq('data_confidence', 'LOW')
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
        success: true, 
        message: 'No fighters need enrichment',
        enriched: 0,
        total: 0 
      }), { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      });
    }

    console.log(`[ENRICH-FIGHTERS] Processing ${fighters.length} fighters...`);

    const results = {
      total: fighters.length,
      enriched: 0,
      api_sports: 0,
      tapology: 0,
      sherdog: 0,
      failed: 0,
      details: [] as Array<{ name: string; source: string; success: boolean }>
    };

    for (const fighter of fighters) {
      const enrichment = await enrichFighter(fighter.name, apiSportsKey, rapidApiKey);
      
      if (enrichment.stats) {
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
          if (enrichment.source === 'sherdog') results.sherdog++;
          
          results.details.push({ name: fighter.name, source: enrichment.source, success: true });
        } else {
          console.error(`[ENRICH-FIGHTERS] Update error for ${fighter.name}:`, updateError);
          results.failed++;
          results.details.push({ name: fighter.name, source: enrichment.source, success: false });
        }
    } else {
        // FALLBACK: Generate odds-based synthetic stats for unknown fighters
        console.log(`[ENRICH-FIGHTERS] Applying odds-based fallback for ${fighter.name}`);
        
        // Get this fighter's odds to derive implied probability
        const { data: fighterRow } = await supabase
          .from('fighters')
          .select('id, weight_class')
          .eq('id', fighter.id)
          .single();
        
        // Get fights for this fighter to find odds
        const { data: fightRows } = await supabase
          .from('fights')
          .select('id, fighter1_id, fighter2_id')
          .or(`fighter1_id.eq.${fighter.id},fighter2_id.eq.${fighter.id}`)
          .limit(1);
        
        let impliedWinRate = 0.5; // default 50/50
        if (fightRows && fightRows.length > 0) {
          const fightId = fightRows[0].id;
          const isF1 = fightRows[0].fighter1_id === fighter.id;
          const { data: oddsRows } = await supabase
            .from('odds')
            .select('fighter1_odds, fighter2_odds')
            .eq('fight_id', fightId)
            .limit(5);
          
          if (oddsRows && oddsRows.length > 0) {
            // Average implied probability from available odds
            const probs = oddsRows.map(o => {
              const americanOdds = isF1 ? o.fighter1_odds : o.fighter2_odds;
              if (!americanOdds) return 0.5;
              if (americanOdds > 0) return 100 / (americanOdds + 100);
              return Math.abs(americanOdds) / (Math.abs(americanOdds) + 100);
            });
            impliedWinRate = probs.reduce((a, b) => a + b, 0) / probs.length;
          }
        }
        
        // Weight-class based distributions
        const wc = (fighterRow?.weight_class || '').toLowerCase();
        const isHeavy = wc.includes('heavy') || wc.includes('light heavy');
        const isLight = wc.includes('bantam') || wc.includes('fly') || wc.includes('straw') || wc.includes('feather');
        
        // Derive synthetic record from implied win rate (assume ~10 fight career)
        const syntheticFights = 8;
        const syntheticWins = Math.round(impliedWinRate * syntheticFights);
        const syntheticLosses = syntheticFights - syntheticWins;
        
        // Weight-class KO/SUB distribution
        let koRate = 0.35, subRate = 0.25, decRate = 0.40;
        if (isHeavy) { koRate = 0.55; subRate = 0.15; decRate = 0.30; }
        if (isLight) { koRate = 0.25; subRate = 0.30; decRate = 0.45; }
        
        const syntheticKOWins = Math.round(syntheticWins * koRate);
        const syntheticSubWins = Math.round(syntheticWins * subRate);
        const syntheticDecWins = syntheticWins - syntheticKOWins - syntheticSubWins;
        
        // Chin rating from implied probability (higher win prob = likely better chin)
        const chinRating = Math.round(40 + impliedWinRate * 40); // 40-80 range
        
        const { error: fallbackError } = await supabase
          .from('fighters')
          .update({
            wins_total: syntheticWins,
            losses_total: syntheticLosses,
            wins_ko: syntheticKOWins,
            wins_sub: syntheticSubWins,
            wins_dec: syntheticDecWins,
            losses_ko: Math.round(syntheticLosses * 0.4),
            losses_sub: Math.round(syntheticLosses * 0.25),
            losses_dec: syntheticLosses - Math.round(syntheticLosses * 0.4) - Math.round(syntheticLosses * 0.25),
            record: `${syntheticWins}-${syntheticLosses}-0`,
            data_source: 'odds-derived',
            data_confidence: 'LOW',
            last_synced_at: new Date().toISOString(),
          })
          .eq('id', fighter.id);
        
        if (!fallbackError) {
          results.enriched++;
          results.details.push({ name: fighter.name, source: 'odds-derived', success: true });
          console.log(`[ENRICH-FIGHTERS] ✓ Fallback applied: ${fighter.name} → ${syntheticWins}-${syntheticLosses} (implied ${Math.round(impliedWinRate * 100)}%)`);
        } else {
          results.failed++;
          results.details.push({ name: fighter.name, source: 'none', success: false });
        }
      }

      // Rate limiting: 100 req/day for API-Sports = ~4 req/hour = 1 every 15 seconds
      // Be conservative to avoid hitting limits
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log(`[ENRICH-FIGHTERS] Complete: ${results.enriched}/${results.total} enriched`);
    console.log(`[ENRICH-FIGHTERS] Sources: API-Sports=${results.api_sports}, Tapology=${results.tapology}, Sherdog=${results.sherdog}`);

    return new Response(JSON.stringify({ 
      success: true, 
      ...results
    }), { 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
    });

  } catch (error) {
    console.error('[ENRICH-FIGHTERS] Fatal error:', error);
    return new Response(JSON.stringify({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }), { 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }, 
      status: 500 
    });
  }
});
