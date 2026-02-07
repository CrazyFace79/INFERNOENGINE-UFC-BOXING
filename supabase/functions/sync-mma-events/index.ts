import { createClient } from "npm:@supabase/supabase-js@2.49.1";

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

const rapidApiCache: Map<string, RapidApiFight[]> = new Map();

async function fetchRapidApiEventData(dateKey: string, rapidApiKey: string): Promise<RapidApiFight[]> {
  const date = new Date(dateKey);
  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];
  const formattedDate = `${monthNames[date.getMonth()]}_${date.getDate()}_${date.getFullYear()}`;
  
  if (rapidApiCache.has(formattedDate)) {
    return rapidApiCache.get(formattedDate)!;
  }

  console.log(`[RAPIDAPI] Fetching data for ${formattedDate}...`);
  
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    
    const response = await fetch(`https://mma-stats.p.rapidapi.com/${formattedDate}`, {
      headers: {
        'x-rapidapi-host': 'mma-stats.p.rapidapi.com',
        'x-rapidapi-key': rapidApiKey
      },
      signal: controller.signal
    });
    clearTimeout(timeout);

    if (!response.ok) {
      console.log(`[RAPIDAPI] No data for ${formattedDate}: ${response.status}`);
      rapidApiCache.set(formattedDate, []);
      return [];
    }

    const data = await response.json();
    const fights = Array.isArray(data) ? data : [];
    console.log(`[RAPIDAPI] Got ${fights.length} fights for ${formattedDate}`);
    rapidApiCache.set(formattedDate, fights);
    return fights;
  } catch (error) {
    console.error(`[RAPIDAPI] Error:`, error);
    rapidApiCache.set(formattedDate, []);
    return [];
  }
}

function parseIntSafe(value: string | undefined): number {
  if (!value) return 0;
  const parsed = parseInt(value, 10);
  return isNaN(parsed) ? 0 : parsed;
}

function findFighterInRapidApiData(fighterName: string, rapidApiData: RapidApiFight[]): RapidApiFighter | null {
  const normalizedName = fighterName.toLowerCase().trim();
  
  for (const fight of rapidApiData) {
    for (const key of Object.keys(fight)) {
      const fighter = fight[key];
      if (fighter && typeof fighter === 'object' && fighter.Name) {
        const apiName = fighter.Name.toLowerCase().trim();
        if (apiName === normalizedName || 
            apiName.includes(normalizedName) || 
            normalizedName.includes(apiName) ||
            apiName.split(' ').pop() === normalizedName.split(' ').pop()) {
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
  
  const winStreak = parseIntSafe(fighter["Current Win Streak"]);
  const loseStreak = parseIntSafe(fighter["Current Lose Streak"]);
  const streak = winStreak > 0 ? winStreak : (loseStreak > 0 ? -loseStreak : 0);

  const hasRealData = (wins + losses) > 0;

  return {
    wins, losses, draws,
    wins_ko: winsKo, wins_sub: winsSub, wins_dec: winsDec,
    losses_ko: lossesKo, losses_sub: lossesSub, losses_dec: lossesDec,
    age: age > 0 ? age : null,
    stance,
    streak,
    record: `${wins}-${losses}-${draws}`,
    hasRealData,
  };
}

// Local database for top fighters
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
  "amanda nunes":[23,5,0,14,4,5,1,1,3,-1],
  "conor mcgregor":[22,6,0,19,1,2,4,1,1,-2,"Southpaw"],
  "nate diaz":[21,13,0,5,11,5,3,3,7,-1,"Southpaw"],
  "jorge masvidal":[35,17,0,16,2,17,4,2,11,-3],
  "kamaru usman":[20,4,0,9,1,10,2,0,2,-2],
  "colby covington":[17,4,0,4,1,12,0,1,3,-2],
  "petr yan":[17,5,0,7,0,10,1,0,4,-1],
  "aljamain sterling":[24,3,0,3,8,13,2,0,1,2],
  "henry cejudo":[16,3,0,6,4,6,1,0,2,-1],
  "deiveson figueiredo":[24,3,1,11,7,6,1,0,2,1],
  "brandon moreno":[21,7,2,8,8,5,1,0,6,-1],
  "francis ngannou":[17,3,0,12,4,1,2,0,1,-1],
  "stipe miocic":[20,4,0,15,0,5,4,0,0,-2],
  "daniel cormier":[22,3,0,10,5,7,2,0,1,-1],
  "khabib nurmagomedov":[29,0,0,8,11,10,0,0,0,13],
  "rose namajunas":[12,6,0,5,3,4,2,1,3,-1,"Southpaw"],
  "joanna jedrzejczyk":[16,5,0,2,3,11,3,0,2,-1],
  "jessica andrade":[25,12,0,8,9,8,3,2,7,1],
  "rob wilkinson":[18,3,0,8,7,3,1,1,1,2],
  "luke trainer":[10,1,0,5,4,1,0,1,0,5],
  "errol zimmerman":[35,12,0,28,0,7,8,0,4,-1],
  "haider khan":[8,2,0,4,3,1,1,0,1,2],
  "jhony gregory":[12,4,0,5,5,2,2,1,1,1],
  "mackenzie stiller":[5,1,0,2,2,1,0,1,0,2],
  "christian echols":[7,2,0,3,3,1,1,0,1,3],
  "shamil musaev":[18,0,0,6,7,5,0,0,0,18],
  "ramazan kuramagomedov":[14,0,0,3,3,8,0,0,0,14],
  "michael chandler":[23,8,0,11,7,5,3,2,3,-1],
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
    record: `${data[0]}-${data[1]}-${data[2]}`,
    hasRealData: true,
  };
}

// ============= SPORT DETECTION =============
// The Odds API uses sport_key "mma_mixed_martial_arts" for everything.
// We detect UFC vs other promotions from fighter names and event context.

function detectSport(event: OddsApiEvent): string {
  const title = (event.sport_title || '').toLowerCase();
  if (title.includes('ufc')) return 'ufc';
  if (title.includes('boxing')) return 'boxing';
  if (title.includes('bellator')) return 'bellator';
  if (title.includes('pfl')) return 'pfl';
  if (title.includes('one')) return 'one_championship';
  // Default: use sport_key
  if (event.sport_key === 'mma_mixed_martial_arts') return 'mma';
  return event.sport_key || 'mma';
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const startTime = Date.now();
  console.log('[SYNC] Starting MMA sync...');

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const oddsApiKey = Deno.env.get('THE_ODDS_API_KEY');
    const rapidApiKey = Deno.env.get('RAPIDAPI_KEY');

    if (!oddsApiKey) {
      return new Response(JSON.stringify({ success: false, error: 'Missing THE_ODDS_API_KEY' }), { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 
      });
    }

    const supabase = createClient(supabaseUrl, supabaseKey);
    const results = { events: 0, fights: 0, odds: 0, fighters: 0, enriched: 0, oddsSkipped: 0 };

    // Fetch events with odds from The Odds API
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    
    const mmaResponse = await fetch(
      `https://api.the-odds-api.com/v4/sports/mma_mixed_martial_arts/odds?apiKey=${oddsApiKey}&regions=us,eu,uk&markets=h2h&oddsFormat=american`,
      { signal: controller.signal }
    );
    clearTimeout(timeout);

    if (!mmaResponse.ok) {
      return new Response(JSON.stringify({ success: false, error: `Odds API: ${mmaResponse.status}` }), { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 502 
      });
    }

    const mmaEvents: OddsApiEvent[] = await mmaResponse.json();
    console.log(`[SYNC] Got ${mmaEvents.length} events from Odds API`);

    const remainingCredits = mmaResponse.headers.get('x-requests-remaining');
    const usedCredits = mmaResponse.headers.get('x-requests-used');
    console.log(`[SYNC] Odds API credits: used=${usedCredits}, remaining=${remainingCredits}`);

    const MAX_EVENTS = 15;
    const eventsToProcess = mmaEvents.slice(0, MAX_EVENTS);
    
    // Pre-fetch RapidAPI MMA Stats data by date
    const dateSet = new Set<string>();
    eventsToProcess.forEach(e => dateSet.add(e.commence_time.split('T')[0]));
    
    const rapidApiDataByDate: Map<string, RapidApiFight[]> = new Map();
    if (rapidApiKey) {
      for (const dateKey of dateSet) {
        const data = await fetchRapidApiEventData(dateKey, rapidApiKey);
        rapidApiDataByDate.set(dateKey, data);
      }
    }

    // Process in batches
    const BATCH_SIZE = 5;
    for (let i = 0; i < eventsToProcess.length; i += BATCH_SIZE) {
      const batch = eventsToProcess.slice(i, i + BATCH_SIZE);
      
      await Promise.all(batch.map(async (event) => {
        const dateKey = event.commence_time.split('T')[0];
        const f1Name = event.home_team;
        const f2Name = event.away_team;
        const rapidApiData = rapidApiDataByDate.get(dateKey) || [];
        const detectedSport = detectSport(event);

        // Get fighter stats from RapidAPI MMA Stats
        let f1Stats = null, f2Stats = null;
        let f1Source = 'the-odds-api', f2Source = 'the-odds-api';
        let f1Confidence: string = 'LOW', f2Confidence: string = 'LOW';

        // Try RapidAPI MMA Stats first
        const f1RapidApi = findFighterInRapidApiData(f1Name, rapidApiData);
        const f2RapidApi = findFighterInRapidApiData(f2Name, rapidApiData);
        
        if (f1RapidApi) {
          const stats = extractFighterStats(f1RapidApi);
          if (stats.hasRealData) {
            f1Stats = stats;
            f1Source = 'rapidapi-mma-stats';
            f1Confidence = 'HIGH';
            results.enriched++;
            console.log(`[SYNC] ✓ RapidAPI stats for ${f1Name}: ${stats.record}`);
          }
        }
        if (f2RapidApi) {
          const stats = extractFighterStats(f2RapidApi);
          if (stats.hasRealData) {
            f2Stats = stats;
            f2Source = 'rapidapi-mma-stats';
            f2Confidence = 'HIGH';
            results.enriched++;
            console.log(`[SYNC] ✓ RapidAPI stats for ${f2Name}: ${stats.record}`);
          }
        }

        // Fallback to local database
        if (!f1Stats) {
          const local = getLocalFighterData(f1Name);
          if (local) {
            f1Stats = local;
            f1Source = 'local-database';
            f1Confidence = 'HIGH';
            results.enriched++;
            console.log(`[SYNC] ✓ Local DB for ${f1Name}: ${local.record}`);
          }
        }
        if (!f2Stats) {
          const local = getLocalFighterData(f2Name);
          if (local) {
            f2Stats = local;
            f2Source = 'local-database';
            f2Confidence = 'HIGH';
            results.enriched++;
            console.log(`[SYNC] ✓ Local DB for ${f2Name}: ${local.record}`);
          }
        }

        // If still no data, DON'T generate fake records
        if (!f1Stats) {
          console.log(`[SYNC] ✗ No data for ${f1Name} — keeping as LOW confidence`);
        }
        if (!f2Stats) {
          console.log(`[SYNC] ✗ No data for ${f2Name} — keeping as LOW confidence`);
        }

        // Upsert event with correct sport label
        const eventName = detectedSport === 'mma' 
          ? `MMA Event - ${dateKey}` 
          : `${detectedSport.toUpperCase()} - ${dateKey}`;
        
        const { data: eventData } = await supabase
          .from('events')
          .upsert({
            external_id: `mma_${dateKey}`,
            name: eventName,
            sport: detectedSport,
            event_date: event.commence_time,
            status: 'upcoming',
            data_source: 'the-odds-api',
            last_synced_at: new Date().toISOString()
          }, { onConflict: 'external_id' })
          .select()
          .single();

        if (!eventData) return;
        results.events++;

        // Upsert fighters — NO fake data, use null/0 if no real stats
        const [f1Result, f2Result] = await Promise.all([
          supabase.from('fighters').upsert({
            external_id: `fighter_${f1Name.toLowerCase().replace(/\s/g, '_')}`,
            name: f1Name,
            sport: detectedSport,
            age: f1Stats?.age || null,
            stance: f1Stats?.stance || null,
            record: f1Stats?.record || null,
            wins_total: f1Stats?.wins ?? 0,
            wins_ko: f1Stats?.wins_ko ?? 0,
            wins_sub: f1Stats?.wins_sub ?? 0,
            wins_dec: f1Stats?.wins_dec ?? 0,
            losses_total: f1Stats?.losses ?? 0,
            losses_ko: f1Stats?.losses_ko ?? 0,
            losses_sub: f1Stats?.losses_sub ?? 0,
            losses_dec: f1Stats?.losses_dec ?? 0,
            streak: f1Stats?.streak ?? 0,
            data_source: f1Source,
            data_confidence: f1Confidence,
            last_synced_at: new Date().toISOString()
          }, { onConflict: 'external_id' }).select().single(),
          
          supabase.from('fighters').upsert({
            external_id: `fighter_${f2Name.toLowerCase().replace(/\s/g, '_')}`,
            name: f2Name,
            sport: detectedSport,
            age: f2Stats?.age || null,
            stance: f2Stats?.stance || null,
            record: f2Stats?.record || null,
            wins_total: f2Stats?.wins ?? 0,
            wins_ko: f2Stats?.wins_ko ?? 0,
            wins_sub: f2Stats?.wins_sub ?? 0,
            wins_dec: f2Stats?.wins_dec ?? 0,
            losses_total: f2Stats?.losses ?? 0,
            losses_ko: f2Stats?.losses_ko ?? 0,
            losses_sub: f2Stats?.losses_sub ?? 0,
            losses_dec: f2Stats?.losses_dec ?? 0,
            streak: f2Stats?.streak ?? 0,
            data_source: f2Source,
            data_confidence: f2Confidence,
            last_synced_at: new Date().toISOString()
          }, { onConflict: 'external_id' }).select().single()
        ]);

        const f1Data = f1Result.data;
        const f2Data = f2Result.data;
        if (!f1Data || !f2Data) return;
        results.fighters += 2;

        // Upsert fight
        const { data: fightData } = await supabase
          .from('fights')
          .upsert({
            external_id: event.id,
            event_id: eventData.id,
            fighter1_id: f1Data.id,
            fighter2_id: f2Data.id,
            fighter1_name: f1Name,
            fighter2_name: f2Name,
            status: 'scheduled',
            data_source: 'the-odds-api',
            last_synced_at: new Date().toISOString()
          }, { onConflict: 'external_id' })
          .select()
          .single();

        if (!fightData) return;
        results.fights++;

        // Persist ALL odds
        const bookmakers = event.bookmakers || [];
        if (bookmakers.length === 0) {
          results.oddsSkipped++;
        }

        for (const bm of bookmakers) {
          const h2h = bm.markets.find(m => m.key === 'h2h');
          if (!h2h) continue;

          const f1Outcome = h2h.outcomes.find(o => o.name === f1Name);
          const f2Outcome = h2h.outcomes.find(o => o.name === f2Name);

          if (f1Outcome && f2Outcome) {
            const { error: oddsError } = await supabase.from('odds').upsert({
              fight_id: fightData.id,
              bookmaker: bm.title,
              bookmaker_key: bm.key,
              fighter1_odds: f1Outcome.price,
              fighter2_odds: f2Outcome.price,
              is_pinnacle: bm.key === 'pinnacle',
              market_type: 'h2h',
              data_source: 'the-odds-api',
              last_update: bm.last_update
            }, { onConflict: 'fight_id,bookmaker' });
            
            if (!oddsError) results.odds++;
          }
        }
      }));
    }

    const duration = Date.now() - startTime;
    console.log(`[SYNC] Completed in ${duration}ms:`, results);

    return new Response(JSON.stringify({ 
      success: true, 
      ...results,
      duration_ms: duration,
      message: `Synced ${results.fights} fights, ${results.odds} odds, ${results.enriched} enriched in ${(duration/1000).toFixed(1)}s`
    }), { 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
    });

  } catch (error) {
    console.error('[SYNC] Error:', error);
    return new Response(JSON.stringify({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }), { 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }, 
      status: 500 
    });
  }
});
