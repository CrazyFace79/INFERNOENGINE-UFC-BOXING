import { BaseApiClient } from './baseApiClient';
import { apiConfig } from '@/config/apiConfig';

class BoxingApiClient extends BaseApiClient {
  constructor() {
    super(apiConfig.boxing);
  }

  /**
   * Fetches a list of boxers.
   * @param {object} params - Query parameters (e.g., { weightClass: 'heavyweight' }).
   * @returns {Promise<any>}
   */
  async getBoxers(params = {}) {
    // This would invoke a 'get-boxing-boxers' Edge Function
    return this.request('get-boxing-boxers', { params });
  }

  /**
   * Fetches a list of fights.
   * @param {object} params - Query parameters (e.g., { status: 'scheduled' }).
   * @returns {Promise<any>}
   */
  async getFights(params = {}) {
    return this.request('get-boxing-fights', { params });
  }

  /**
   * Fetches upcoming fights/events.
   * @returns {Promise<any>}
   */
  async getUpcomingFights() {
    return this.request('get-boxing-upcoming-fights', { params: { date: 'upcoming' } });
  }
}

export const boxingApiClient = new BoxingApiClient();