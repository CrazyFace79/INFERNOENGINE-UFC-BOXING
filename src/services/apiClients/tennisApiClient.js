import { BaseApiClient } from './baseApiClient';
import { apiConfig } from '@/config/apiConfig';

class TennisApiClient extends BaseApiClient {
  constructor() {
    super(apiConfig.tennis);
  }

  async getPlayers(params = {}) {
    return this.request('get-tennis-players', { params });
  }

  async getMatches(params) {
    if (!params.date) {
      throw new Error('getMatches requires a date parameter.');
    }
    return this.request('get-tennis-matches', { params });
  }

  async getUpcomingMatches() {
    return this.request('get-tennis-upcoming-matches', {});
  }

  async getPlayerStats(params) {
    if (!params.id) {
      throw new Error('getPlayerStats requires a player ID.');
    }
    return this.request('get-tennis-player-stats', { params });
  }
}

export const tennisApiClient = new TennisApiClient();