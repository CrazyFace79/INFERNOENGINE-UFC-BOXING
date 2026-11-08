import { BaseApiClient } from './baseApiClient';
import { apiConfig } from '@/config/apiConfig';

class FootballApiClient extends BaseApiClient {
  constructor() {
    super(apiConfig.football);
  }

  async getLeagues(params = {}) {
    return this.request('get-football-leagues', { params });
  }

  async getTeams(params) {
    if (!params.league || !params.season) {
      throw new Error('getTeams requires league and season parameters.');
    }
    return this.request('get-football-teams', { params });
  }

  async getMatches(params) {
    if (!params.league || !params.season) {
      throw new Error('getMatches requires league and season parameters.');
    }
    return this.request('get-football-matches', { params });
  }

  async getUpcomingMatches(params) {
    return this.request('get-football-upcoming-matches', { params });
  }

  async getStandings(params) {
    if (!params.league || !params.season) {
      throw new Error('getStandings requires league and season parameters.');
    }
    return this.request('get-football-standings', { params });
  }

  async getPlayerStats(params) {
    if (!params.team) {
      throw new Error('getPlayerStats requires a team parameter.');
    }
    return this.request('get-football-player-stats', { params });
  }
}

export const footballApiClient = new FootballApiClient();