import { pinnacleOddsClient } from './pinnacleOddsClient';
import { betfairOddsClient } from './betfairOddsClient';
import { draftkingsOddsClient } from './draftkingsOddsClient';
import { fanduelOddsClient } from './fanduelOddsClient';
import { betmgmOddsClient } from './betmgmOddsClient';

const clients = [
  pinnacleOddsClient,
  betfairOddsClient,
  draftkingsOddsClient,
  fanduelOddsClient,
  betmgmOddsClient,
];

/**
 * Aggregates odds from multiple sportsbook clients for a given event.
 */
class OddsAggregator {
  /**
   * Fetches odds from all configured clients concurrently.
   * @param {string} eventId - The unique ID of the event.
   * @returns {Promise<Array<object>>} An array of odds objects from each sportsbook.
   */
  async getAggregatedOdds(eventId) {
    const oddsPromises = clients.map(client => client.fetchOdds(eventId).catch(e => {
      console.error(`Failed to fetch odds from ${client.constructor.name}:`, e.message);
      return null; // Return null on failure so Promise.all doesn't reject
    }));

    const results = await Promise.all(oddsPromises);
    
    // Filter out any null results from failed fetches
    return results.filter(result => result !== null);
  }
}

export const oddsAggregator = new OddsAggregator();