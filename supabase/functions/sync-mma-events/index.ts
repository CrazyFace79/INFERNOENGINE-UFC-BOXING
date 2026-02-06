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

interface RapidApiFighter {
  Name?: string;
  Wins?: string;
  Losses?: string;
  Draws?: string;
  "Win by KO"?: string;
  "Win by Submission"?: string;
  "Win by Decision"?: string;
  "Loss by KO"?: string;
  "Loss by Submission"?: string;
  "Loss by Decision"?: string;
  Age?: string;
  Stance?: string;
  "Current Win Streak"?: string;
  "Current Lose Streak"?: string;
}

interface RapidApiFight {
  Fighter1?: RapidApiFighter;
  Fighter2?: RapidApiFighter;
  [key: string]: RapidApiFighter | undefined;
}

interface BalldontlieFighter {
  id?: number;
  name?: string;
  record?: string;
  stance?: string;
  reach?: string;
  height?: string;
  nationality?: string;
  weight_class?: string;
}

// Cache for RapidAPI event data
const rapidApiCache: Map<string, RapidApiFight[]> = new Map();
const balldontlieCache: Map<string, BalldontlieFighter | null> = new Map();

async function fetchRapidApiEventData(dateKey: string, rapidApiKey: string): Promise<RapidApiFight[]> {
  // Format date as "February_28_2026"
  const date = new Date(dateKey);
  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];
  const formattedDate = `${monthNames[date.getMonth()]}_${date.getDate()}_${date.getFullYear()}`;
  
  const cacheKey = formattedDate;
  if (rapidApiCache.has(cacheKey)) {
    console.log(`[RAPIDAPI] Using cached data for ${formattedDate}`);
    return rapidApiCache.get(cacheKey)!;
  }

  console.log(`[RAPIDAPI] Fetching data for ${formattedDate}...`);
  
  try {
    const response = await fetch(`https://mma-stats.p.rapidapi.com/${formattedDate}`, {
      headers: {
        'x-rapidapi-host': 'mma-stats.p.rapidapi.com',
        'x-rapidapi-key': rapidApiKey
      }
    });

    if (!response.ok) {
      console.log(`[RAPIDAPI] No data for ${formattedDate}: ${response.status}`);
      return [];
    }

    const data = await response.json();
    console.log(`[RAPIDAPI] Got ${Array.isArray(data) ? data.length : 0} fights for ${formattedDate}`);
    
    const fights = Array.isArray(data) ? data : [];
    rapidApiCache.set(cacheKey, fights);
    return fights;
  } catch (error) {
    console.error(`[RAPIDAPI] Error fetching ${formattedDate}:`, error);
    return [];
  }
}

// Rate limiter for Balldontlie (5 req/min = 1 every 12 seconds)
let lastBalldontlieCall = 0;
const BALLDONTLIE_RATE_LIMIT_MS = 12500; // 12.5 seconds between calls

async function fetchBalldontlieFighter(fighterName: string, apiKey: string): Promise<BalldontlieFighter | null> {
  const cacheKey = fighterName.toLowerCase();
  if (balldontlieCache.has(cacheKey)) {
    return balldontlieCache.get(cacheKey) || null;
  }

  // Respect rate limit
  const now = Date.now();
  const timeSinceLastCall = now - lastBalldontlieCall;
  if (timeSinceLastCall < BALLDONTLIE_RATE_LIMIT_MS) {
    const waitTime = BALLDONTLIE_RATE_LIMIT_MS - timeSinceLastCall;
    console.log(`[BALLDONTLIE] Rate limiting, waiting ${waitTime}ms...`);
    await new Promise(resolve => setTimeout(resolve, waitTime));
  }
  lastBalldontlieCall = Date.now();

  try {
    const encodedName = encodeURIComponent(fighterName);
    const response = await fetch(`https://api.balldontlie.io/mma/v1/fighters?search=${encodedName}`, {
      headers: {
        'Authorization': apiKey
      }
    });

    if (response.status === 429) {
      console.log(`[BALLDONTLIE] Rate limited for ${fighterName}, skipping...`);
      return null; // Don't cache 429 errors
    }

    if (!response.ok) {
      console.log(`[BALLDONTLIE] No data for ${fighterName}: ${response.status}`);
      balldontlieCache.set(cacheKey, null);
      return null;
    }

    const data = await response.json();
    const fighters = data.data || [];
    
    if (fighters.length === 0) {
      console.log(`[BALLDONTLIE] No fighters found for ${fighterName}`);
      balldontlieCache.set(cacheKey, null);
      return null;
    }

    // Find best match
    const normalizedSearch = fighterName.toLowerCase().trim();
    const match = fighters.find((f: BalldontlieFighter) => 
      f.name?.toLowerCase().trim() === normalizedSearch ||
      f.name?.toLowerCase().includes(normalizedSearch) ||
      normalizedSearch.includes(f.name?.toLowerCase() || '')
    ) || fighters[0];

    console.log(`[BALLDONTLIE] Found: "${fighterName}" -> "${match.name}" (${match.record})`);
    balldontlieCache.set(cacheKey, match);
    return match;
  } catch (error) {
    console.error(`[BALLDONTLIE] Error fetching ${fighterName}:`, error);
    balldontlieCache.set(cacheKey, null);
    return null;
  }
}

function parseBalldontlieRecord(record: string | undefined): { wins: number; losses: number; draws: number } {
  if (!record) return { wins: 0, losses: 0, draws: 0 };
  const parts = record.split('-').map(p => parseInt(p, 10) || 0);
  return { wins: parts[0] || 0, losses: parts[1] || 0, draws: parts[2] || 0 };
}

function parseIntSafe(value: string | undefined): number {
  if (!value) return 0;
  const parsed = parseInt(value, 10);
  return isNaN(parsed) ? 0 : parsed;
}

function findFighterInRapidApiData(fighterName: string, rapidApiData: RapidApiFight[]): RapidApiFighter | null {
  const normalizedName = fighterName.toLowerCase().trim();
  
  for (const fight of rapidApiData) {
    // Check Fighter1 and Fighter2 properties
    for (const key of Object.keys(fight)) {
      const fighter = fight[key];
      if (fighter && typeof fighter === 'object' && fighter.Name) {
        const apiName = fighter.Name.toLowerCase().trim();
        // Match by exact name or partial match
        if (apiName === normalizedName || 
            apiName.includes(normalizedName) || 
            normalizedName.includes(apiName) ||
            // Match last name
            apiName.split(' ').pop() === normalizedName.split(' ').pop()) {
          console.log(`[RAPIDAPI] Found match: "${fighterName}" -> "${fighter.Name}"`);
          return fighter;
        }
      }
    }
  }
  
  return null;
}

function extractFighterStats(fighter: RapidApiFighter) {
  const wins = parseIntSafe(fighter.Wins);
  const losses = parseIntSafe(fighter.Losses);
  const draws = parseIntSafe(fighter.Draws);
  const winsKo = parseIntSafe(fighter["Win by KO"]);
  const winsSub = parseIntSafe(fighter["Win by Submission"]);
  const winsDec = parseIntSafe(fighter["Win by Decision"]);
  const lossesKo = parseIntSafe(fighter["Loss by KO"]);
  const lossesSub = parseIntSafe(fighter["Loss by Submission"]);
  const lossesDec = parseIntSafe(fighter["Loss by Decision"]);
  const age = parseIntSafe(fighter.Age);
  const stance = fighter.Stance || null;
  
  // Calculate streak
  const winStreak = parseIntSafe(fighter["Current Win Streak"]);
  const loseStreak = parseIntSafe(fighter["Current Lose Streak"]);
  const streak = winStreak > 0 ? winStreak : (loseStreak > 0 ? -loseStreak : 0);

  return {
    wins, losses, draws,
    wins_ko: winsKo, wins_sub: winsSub, wins_dec: winsDec,
    losses_ko: lossesKo, losses_sub: lossesSub, losses_dec: lossesDec,
    age: age > 0 ? age : null,
    stance,
    streak,
    record: `${wins}-${losses}-${draws}`
  };
}

// Fallback local database for top fighters
const FIGHTERS: Record<string, [number,number,number,number,number,number,number,number,number,number,string?]> = {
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
  "kayla harrison":[18,1,0,3,6,9,0,0,1,3],
  "valentina shevchenko":[23,4,0,8,7,8,0,0,4,-1],
};

function getLocalFighterData(name: string) {
  const key = name.toLowerCase().trim().replace(/[^a-z\s]/g, '').replace(/\s+/g, ' ');
  const data = FIGHTERS[key];
  if (!data) return null;
  return {
    wins: data[0], losses: data[1], draws: data[2],
    wins_ko: data[3], wins_sub: data[4], wins_dec: data[5],
    losses_ko: data[6], losses_sub: data[7], losses_dec: data[8],
    streak: data[9], stance: data[10] || null,
    age: null,
    record: `${data[0]}-${data[1]}-${data[2]}`
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  console.log('[SYNC] Starting MMA sync with multi-source enrichment...');

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const oddsApiKey = Deno.env.get('THE_ODDS_API_KEY');
    const rapidApiKey = Deno.env.get('RAPIDAPI_KEY');
    const balldontlieKey = Deno.env.get('BALLDONTLIE_API_KEY');

    if (!oddsApiKey) {
      console.log('[SYNC] Missing THE_ODDS_API_KEY');
      return new Response(JSON.stringify({ success: false, error: 'Missing THE_ODDS_API_KEY' }), { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 
      });
    }

    console.log('[SYNC] API keys found, creating client...');
    console.log(`[SYNC] RapidAPI key: ${rapidApiKey ? rapidApiKey.substring(0, 8) + '...' : 'MISSING'}`);
    console.log(`[SYNC] Balldontlie key: ${balldontlieKey ? balldontlieKey.substring(0, 8) + '...' : 'MISSING'}`);
    
    const supabase = createClient(supabaseUrl, supabaseKey);
    const results = { events: 0, fights: 0, odds: 0, fighters: 0, enriched_rapidapi: 0, enriched_balldontlie: 0, enriched_local: 0 };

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
    console.log(`[SYNC] Got ${mmaEvents.length} events from Odds API`);

    // Group events by date for efficient RapidAPI calls
    const eventsByDate: Map<string, OddsApiEvent[]> = new Map();
    for (const event of mmaEvents.slice(0, 10)) { // Process first 10 events
      const dateKey = event.commence_time.split('T')[0];
      if (!eventsByDate.has(dateKey)) {
        eventsByDate.set(dateKey, []);
      }
      eventsByDate.get(dateKey)!.push(event);
    }

    // Pre-fetch RapidAPI data for all dates
    const rapidApiDataByDate: Map<string, RapidApiFight[]> = new Map();
    if (rapidApiKey) {
      for (const dateKey of eventsByDate.keys()) {
        const data = await fetchRapidApiEventData(dateKey, rapidApiKey);
        rapidApiDataByDate.set(dateKey, data);
      }
    }

    for (const [dateKey, events] of eventsByDate) {
      const rapidApiData = rapidApiDataByDate.get(dateKey) || [];
      
      for (const event of events) {
        const f1Name = event.home_team;
        const f2Name = event.away_team;

        console.log(`[SYNC] Processing: ${f1Name} vs ${f2Name}`);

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

        // Try RapidAPI first, then fallback to local database
        let f1Stats = null;
        let f2Stats = null;
        let f1Source = 'the-odds-api';
        let f2Source = 'the-odds-api';
        let f1Confidence = 'LOW';
        let f2Confidence = 'LOW';

        // Try RapidAPI enrichment
        if (rapidApiKey && rapidApiData.length > 0) {
          const f1RapidApi = findFighterInRapidApiData(f1Name, rapidApiData);
          const f2RapidApi = findFighterInRapidApiData(f2Name, rapidApiData);

          if (f1RapidApi) {
            f1Stats = extractFighterStats(f1RapidApi);
            f1Source = 'rapidapi-mma-stats';
            f1Confidence = 'HIGH';
            results.enriched_rapidapi++;
          }
          if (f2RapidApi) {
            f2Stats = extractFighterStats(f2RapidApi);
            f2Source = 'rapidapi-mma-stats';
            f2Confidence = 'HIGH';
            results.enriched_rapidapi++;
          }
        }

        // Try Balldontlie API as second source
        if (!f1Stats && balldontlieKey) {
          const f1Balldontlie = await fetchBalldontlieFighter(f1Name, balldontlieKey);
          if (f1Balldontlie && f1Balldontlie.record) {
            const parsed = parseBalldontlieRecord(f1Balldontlie.record);
            f1Stats = {
              wins: parsed.wins,
              losses: parsed.losses,
              draws: parsed.draws,
              wins_ko: 0, wins_sub: 0, wins_dec: 0,
              losses_ko: 0, losses_sub: 0, losses_dec: 0,
              streak: 0,
              stance: f1Balldontlie.stance || null,
              age: null,
              record: f1Balldontlie.record
            };
            f1Source = 'balldontlie-mma';
            f1Confidence = 'MEDIUM';
            results.enriched_balldontlie++;
          }
        }
        if (!f2Stats && balldontlieKey) {
          const f2Balldontlie = await fetchBalldontlieFighter(f2Name, balldontlieKey);
          if (f2Balldontlie && f2Balldontlie.record) {
            const parsed = parseBalldontlieRecord(f2Balldontlie.record);
            f2Stats = {
              wins: parsed.wins,
              losses: parsed.losses,
              draws: parsed.draws,
              wins_ko: 0, wins_sub: 0, wins_dec: 0,
              losses_ko: 0, losses_sub: 0, losses_dec: 0,
              streak: 0,
              stance: f2Balldontlie.stance || null,
              age: null,
              record: f2Balldontlie.record
            };
            f2Source = 'balldontlie-mma';
            f2Confidence = 'MEDIUM';
            results.enriched_balldontlie++;
          }
        }

        // Fallback to local database
        if (!f1Stats) {
          const localData = getLocalFighterData(f1Name);
          if (localData) {
            f1Stats = localData;
            f1Source = 'local-database';
            f1Confidence = 'HIGH';
            results.enriched_local++;
          }
        }
        if (!f2Stats) {
          const localData = getLocalFighterData(f2Name);
          if (localData) {
            f2Stats = localData;
            f2Source = 'local-database';
            f2Confidence = 'HIGH';
            results.enriched_local++;
          }
        }

        // Upsert fighters
        const { data: f1Data } = await supabase
          .from('fighters')
          .upsert({
            external_id: `fighter_${f1Name.toLowerCase().replace(/\s/g, '_')}`,
            name: f1Name,
            sport: 'ufc',
            age: f1Stats?.age || null,
            stance: f1Stats?.stance || null,
            record: f1Stats?.record || null,
            wins_total: f1Stats?.wins || 0,
            wins_ko: f1Stats?.wins_ko || 0,
            wins_sub: f1Stats?.wins_sub || 0,
            wins_dec: f1Stats?.wins_dec || 0,
            losses_total: f1Stats?.losses || 0,
            losses_ko: f1Stats?.losses_ko || 0,
            losses_sub: f1Stats?.losses_sub || 0,
            losses_dec: f1Stats?.losses_dec || 0,
            streak: f1Stats?.streak || 0,
            data_source: f1Source,
            data_confidence: f1Confidence,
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
            age: f2Stats?.age || null,
            stance: f2Stats?.stance || null,
            record: f2Stats?.record || null,
            wins_total: f2Stats?.wins || 0,
            wins_ko: f2Stats?.wins_ko || 0,
            wins_sub: f2Stats?.wins_sub || 0,
            wins_dec: f2Stats?.wins_dec || 0,
            losses_total: f2Stats?.losses || 0,
            losses_ko: f2Stats?.losses_ko || 0,
            losses_sub: f2Stats?.losses_sub || 0,
            losses_dec: f2Stats?.losses_dec || 0,
            streak: f2Stats?.streak || 0,
            data_source: f2Source,
            data_confidence: f2Confidence,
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

        // Process bookmakers
        const bookmakers = event.bookmakers.slice(0, 5);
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
    }

    const totalEnriched = results.enriched_rapidapi + results.enriched_balldontlie + results.enriched_local;
    console.log(`[SYNC] Complete! ${JSON.stringify(results)}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Synced: ${results.events} events, ${results.fights} fights, ${totalEnriched} enriched (${results.enriched_rapidapi} RapidAPI, ${results.enriched_balldontlie} Balldontlie, ${results.enriched_local} local)`, 
        results 
      }),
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
