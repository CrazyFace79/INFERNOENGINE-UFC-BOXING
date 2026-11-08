import { supabase } from '@/lib/customSupabaseClient';

/**
 * Service for storing and retrieving historical odds data.
 */
class OddsHistoryService {
  /**
   * Stores a snapshot of odds for an event in the database.
   * This would typically be called by a Supabase Edge Function.
   * @param {object} oddsData - An object from an odds client.
   * @returns {Promise<void>}
   */
  async storeOddsSnapshot(oddsData) {
    const { eventId, sport, sportsbook, odds } = oddsData;
    
    const { error } = await supabase.from('odds_history').insert({
      event_id: eventId,
      sport: sport || 'unknown',
      sportsbook,
      odds,
    });

    if (error) {
      console.error('Error storing odds snapshot:', error);
    }
  }
}

export const oddsHistoryService = new OddsHistoryService();