/**
 * Placeholder client for fetching odds from FanDuel.
 */
class FanDuelOddsClient {
  async fetchOdds(eventId) {
    console.log(`[FanDuel] Fetching odds for event: ${eventId}`);
    // In a real app, this would call a Supabase Edge Function 'fetch-fanduel-odds'
    return Promise.resolve({
      sportsbook: 'fanduel',
      eventId,
      odds: { competitor_a: -112, competitor_b: -108 },
    });
  }
}

export const fanduelOddsClient = new FanDuelOddsClient();