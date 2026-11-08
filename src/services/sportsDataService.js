import React from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import logger from '@/utils/logger';

// Mock data imports
import ufcUpcomingData from '@/mock/ufc_upcoming.json';
import footballUpcomingData from '@/mock/football_upcoming.json';
import nbaUpcomingData from '@/mock/nba_upcoming.json';
import boxingUpcomingData from '@/mock/boxing_upcoming.json';
import k1UpcomingData from '@/mock/k1_upcoming.json';
import tennisUpcomingData from '@/mock/tennis_upcoming.json';
import nflUpcomingData from '@/mock/nfl_upcoming.json';
import nhlUpcomingData from '@/mock/nhl_upcoming.json';
import mlbUpcomingData from '@/mock/mlb_upcoming.json';
import f1UpcomingData from '@/mock/f1_upcoming.json';
import motogpUpcomingData from '@/mock/motogp_upcoming.json';
import esportsUpcomingData from '@/mock/esports_upcoming.json';

class SportsDataService {
  /**
   * Provides a fallback to mock data if the database query fails.
   * This ensures the application remains functional even with DB issues.
   */
  getMockUpcomingEvents() {
    logger.warn('Falling back to mock data for upcoming events.');
    
    // Helper to add sport_key if missing
    const withSportKey = (events, key) => (events || []).map(event => ({ ...event, sport_key: event.sport_key || key }));

    const allMockEvents = [
      ...withSportKey(ufcUpcomingData?.events, 'ufc'),
      ...withSportKey(footballUpcomingData?.matches, 'soccer_epl'), // Assuming EPL, adjust if needed
      ...withSportKey(nbaUpcomingData?.games, 'basketball_nba'),
      ...withSportKey(boxingUpcomingData?.events, 'boxing'),
      ...withSportKey(k1UpcomingData?.events, 'k1'),
      ...withSportKey(tennisUpcomingData?.events, 'tennis'),
      ...withSportKey(nflUpcomingData?.events, 'americanfootball_nfl'),
      ...withSportKey(nhlUpcomingData?.events, 'icehockey_nhl'),
      ...withSportKey(mlbUpcomingData?.events, 'baseball_mlb'),
      ...withSportKey(f1UpcomingData?.events, 'f1'),
      ...withSportKey(motogpUpcomingData?.events, 'motogp'),
      ...withSportKey(esportsUpcomingData?.events, 'esports'),
    ];
    // Normalize mock data to match DB schema if needed
    return allMockEvents.map(event => ({ ...event, id: event.id || `${event.home_team}-${event.away_team}-${event.commence_time}` }));
  }

  /**
   * Fetches all upcoming events. It first tries the database and falls back
   * to mock data if the DB call fails.
   */
  async getUpcomingEvents() {
    try {
      // NOTE: Temporarily disabling the Supabase call to use mock data,
      // as the `upcoming_events` table does not exist in the provided schema.
      // To re-enable, create the table and uncomment the code below.
      /*
      const { data, error } = await supabase
        .from('upcoming_events')
        .select('*')
        .gt('event_date', new Date().toISOString())
        .order('event_date', { ascending: true });

      if (error) {
        throw new Error(error.message);
      }
      
      if (data && data.length > 0) {
        return data;
      }
      */
      
      // If we are here, it's either because the DB call was disabled, failed, or returned no data.
      // We will proceed with mock data.
      return this.getMockUpcomingEvents();

    } catch (error) {
      logger.error("Error fetching upcoming events from DB, falling back to mock:", error);
      return this.getMockUpcomingEvents();
    }
  }

  /**
   * Fetches and enriches a single event's data using an edge function.
   * @param {string} eventId - The unique ID of the event.
   */
  async getEnrichedEvent(eventId) {
    const { data, error } = await supabase.functions.invoke('enrich-event-data', {
      body: { eventId },
    });

    if (error) {
      logger.error("Error enriching event data:", error);
      throw new Error(error.message);
    }
    
    return data;
  }
}

// Export a singleton instance of the service
export const sportsDataService = new SportsDataService();