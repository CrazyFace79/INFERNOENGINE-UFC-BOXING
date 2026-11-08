/**
 * Placeholder client for fetching odds from BetMGM.
 */
class BetMGMOddsClient {
  async fetchOdds(eventId) {
    console.log(`[BetMGM] Fetching odds for event: ${eventId}`);
    // In a real app, this would call a Supabase Edge Function 'fetch-betmgm-odds'
    return Promise.resolve({
      sportsbook: 'betmgm',
      eventId,
      odds: { competitor_a: -105, competitor_b: -115 },
    });
  }
}

export const betmgmOddsClient = new BetMGMOddsClient();