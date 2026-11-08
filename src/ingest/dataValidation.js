import { getRequiredFields } from '@/utils/dataCompleteness';

/**
 * Validates an entity against a schema of required fields.
 * @param {object} entity - The data object to validate.
 * @param {Array<string>} requiredFields - A list of fields that must be present.
 * @returns {{score: number, missingFields: Array<string>}} The completeness score and a list of missing fields.
 */
const validateEntity = (entity, requiredFields) => {
  if (!entity) return { score: 0, missingFields: requiredFields };

  let presentFields = 0;
  const missingFields = [];

  requiredFields.forEach(field => {
    if (entity[field] !== null && typeof entity[field] !== 'undefined' && entity[field] !== '') {
      presentFields++;
    } else {
      missingFields.push(field);
    }
  });

  const score = (presentFields / requiredFields.length) * 100;
  return { score: Math.round(score), missingFields };
};

/**
 * Validates fighter data.
 * @param {object} fighter - The fighter object.
 * @returns {{score: number, missingFields: Array<string>}}
 */
export const validateFighterData = (fighter) => {
  const requiredFields = getRequiredFields('fighter');
  return validateEntity(fighter, requiredFields);
};

/**
 * Validates team data.
 * @param {object} team - The team object.
 * @returns {{score: number, missingFields: Array<string>}}
 */
export const validateTeamData = (team) => {
  const requiredFields = getRequiredFields('team');
  return validateEntity(team, requiredFields);
};

/**
 * Validates match data.
 * @param {object} match - The match object.
 * @returns {{score: number, missingFields: Array<string>}}
 */
export const validateMatchData = (match) => {
  const requiredFields = getRequiredFields('match');
  return validateEntity(match, requiredFields);
};