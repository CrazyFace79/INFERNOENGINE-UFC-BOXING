import { BaseApiClient } from './baseApiClient';
import { apiConfig } from '@/config/apiConfig';

class K1ApiClient extends BaseApiClient {
  constructor() {
    super(apiConfig.k1);
  }

  /**
   * Fetches a list of K1/Kickboxing fighters.
   * @param {object} params - Query parameters.
   * @returns {Promise<any>}
   */
  async getFighters(params = {}) {
    return this.request('get-k1-fighters', { params });
  }

  /**
   * Fetches a list of K1/Kickboxing fights.
   * @param {object} params - Query parameters.
   * @returns {Promise<any>}
   */
  async getFights(params = {}) {
    return this.request('get-k1-fights', { params });
  }

  /**
   * Fetches upcoming K1/Kickboxing fights.
   * @returns {Promise<any>}
   */
  async getUpcomingFights() {
    return this.request('get-k1-upcoming-fights', { params: { date: 'upcoming' } });
  }
}

export const k1ApiClient = new K1ApiClient();