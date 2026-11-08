import { validateFighterData, validateTeamData, validateMatchData } from '@/ingest/dataValidation';
import { reinforceEntity } from '@/ingest/dataReinforcement';
import { getRequiredFields } from '@/utils/dataCompleteness';

/**
 * Orchestrates the data quality and reinforcement pipeline.
 */
class DataQualityService {
  /**
   * Runs a full quality check on a given event.
   * @param {string} sport - The sport of the event.
   * @param {object} event - The event object.
   * @returns {{overallScore: number, incompleteItems: Array}} A report on the data quality.
   */
  runFullCheck(sport, event) {
    if (!event) return { overallScore: 100, incompleteItems: [] };

    let totalScore = 0;
    let itemsChecked = 0;
    const incompleteItems = [];

    const processCompetitor = (competitor, entityType) => {
      const requiredFields = getRequiredFields(entityType);
      const reinforced = reinforceEntity(competitor, entityType, requiredFields, sport);
      
      const validation = entityType === 'fighter' ? validateFighterData(reinforced.entity) : validateTeamData(reinforced.entity);
      
      totalScore += validation.score;
      itemsChecked++;
      
      if (validation.score < 100) {
        incompleteItems.push({
          name: competitor.name,
          type: entityType,
          score: validation.score,
          missing: validation.missingFields,
        });
      }
      return reinforced.entity;
    };

    // Process competitors
    if (event.fights && event.fights.length > 0) { // UFC-style event
      event.fights.forEach(fight => {
        fight.competitor_a = processCompetitor(fight.competitor_a, 'fighter');
        fight.competitor_b = processCompetitor(fight.competitor_b, 'fighter');
      });
    } else { // Team or 1v1 sport event
      const entityType = ['ufc', 'boxing', 'k1', 'tennis'].includes(sport) ? 'fighter' : 'team';
      event.competitor_a = processCompetitor(event.competitor_a, entityType);
      event.competitor_b = processCompetitor(event.competitor_b, entityType);
    }

    // Process the match/event itself
    const matchValidation = validateMatchData(event);
    totalScore += matchValidation.score;
    itemsChecked++;
    if (matchValidation.score < 100) {
        incompleteItems.push({
            name: event.name,
            type: 'match',
            score: matchValidation.score,
            missing: matchValidation.missingFields,
        });
    }

    const overallScore = itemsChecked > 0 ? Math.round(totalScore / itemsChecked) : 100;

    return {
      overallScore,
      incompleteItems,
    };
  }
}

export const dataQualityService = new DataQualityService();