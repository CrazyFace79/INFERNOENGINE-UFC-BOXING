import { BaseApiClient } from './baseApiClient';
import { apiConfig } from '@/config/apiConfig';

class NbaApiClient extends BaseApiClient {
  constructor() {
    super(apiConfig.nba);
  }

  async getTeams(params = {}) {
    return this.request('get-nba-teams', { params });
  }

  async getPlayers(params = {}) {
    return this.request('get-nba-players', { params });
  }

  async getGames(params) {
    if (!params.date) {
      throw new Error('getGames requires a date parameter.');
    }
    return this.request('get-nba-games', { params });
  }

  async getUpcomingGames() {
    return this.request('get-nba-upcoming-games', {});
  }

  async getPlayerStats(params) {
    if (!params.id) {
      throw new Error('getPlayerStats requires a player ID.');
    }
    return this.request('get-nba-player-stats', { params });
  }

  async getTeamStats(params) {
    if (!params.id) {
      throw new Error('getTeamStats requires a team ID.');
    }
    return this.request('get-nba-team-stats', { params });
  }
}

export const nbaApiClient = new NbaApiClient();