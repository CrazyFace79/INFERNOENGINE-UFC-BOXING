/**
 * Placeholder client for fetching odds from DraftKings.
 */
class DraftKingsOddsClient {
  async fetchOdds(eventId) {
    console.log(`[DraftKings] Fetching odds for event: ${eventId}`);
    // In a real app, this would call a Supabase Edge Function 'fetch-draftkings-odds'
    return Promise.resolve({
      sportsbook: 'draftkings',
      eventId,
      odds: { competitor_a: -110, competitor_b: -110 },
    });
  }
}

export const draftkingsOddsClient = new DraftKingsOddsClient();