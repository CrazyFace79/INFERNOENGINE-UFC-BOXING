import { supabase } from '@/lib/customSupabaseClient';

/**
 * Service to orchestrate fetching upcoming events from the centralized
 * `upcoming_events` table.
 */
class UpcomingEventsService {
  /**
   * Fetches all upcoming events from the database, sorted by date.
   */
  async getUpcomingEvents() {
    const { data, error } = await supabase
      .from('upcoming_events')
      .select('*')
      .gt('event_date', new Date().toISOString())
      .order('event_date', { ascending: true });

    if (error) {
      console.error("Error fetching upcoming events:", error);
      throw new Error(error.message);
    }

    return data || [];
  }

   /**
   * Fetches and enriches a single event's data.
   * @param {string} eventId - The unique ID of the event.
   */
  async getEnrichedEvent(eventId) {
    const { data, error } = await supabase.functions.invoke('enrich-event-data', {
      body: { eventId },
    });

    if (error) {
      console.error("Error enriching event data:", error);
      throw new Error(error.message);
    }
    
    return data;
  }
}

export const upcomingEventsService = new UpcomingEventsService();