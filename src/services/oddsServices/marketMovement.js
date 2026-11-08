import { supabase } from '@/lib/customSupabaseClient';

/**
 * Tracks changes in odds over time for a specific event.
 * This is a conceptual service. The heavy lifting is done by the
 * track-market-movement Edge Function.
 */
class MarketMovementService {
  /**
   * Fetches the historical odds for a given event to chart its movement.
   * @param {string} eventId - The unique identifier for the event.
   * @returns {Promise<Array<object>>} A list of historical odds records.
   */
  async getOddsMovement(eventId) {
    const { data, error } = await supabase
      .from('odds_history')
      .select('sportsbook, odds, timestamp')
      .eq('event_id', eventId)
      .order('timestamp', { ascending: true });

    if (error) {
      console.error('Error fetching odds movement:', error);
      return [];
    }
    return data;
  }
}

export const marketMovementService = new MarketMovementService();