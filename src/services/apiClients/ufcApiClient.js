import { BaseApiClient } from './baseApiClient';
import { apiConfig } from '@/config/apiConfig';

class UfcApiClient extends BaseApiClient {
  constructor() {
    super(apiConfig.ufc);
  }

  /**
   * Fetches a list of all fighters.
   * @param {object} params - Query parameters (e.g., { weight_class: 'Lightweight' }).
   * @returns {Promise<any>}
   */
  async getFighters(params = {}) {
    // This would invoke a 'get-ufc-fighters' Edge Function
    return this.request('get-ufc-fighters', { params });
  }

  /**
   * Fetches a list of fights for a given event.
   * @param {object} params - Query parameters (e.g., { event_id: 123 }).
   * @returns {Promise<any>}
   */
  async getFights(params = {}) {
    return this.request('get-ufc-fights', { params });
  }

  /**
   * Fetches upcoming UFC events.
   * @returns {Promise<any>}
   */
  async getUpcomingEvents() {
    return this.request('get-ufc-upcoming-events', {});
  }

  /**
   * Fetches detailed stats for a specific fighter.
   * @param {string} fighterId - The ID of the fighter.
   * @returns {Promise<any>}
   */
  async getFighterStats(fighterId) {
    if (!fighterId) {
      throw new Error('getFighterStats requires a fighterId.');
    }
    return this.request('get-ufc-fighter-stats', { params: { id: fighterId } });
  }
}

export const ufcApiClient = new UfcApiClient();