import { queryFallbackSources } from '@/ingest/fallbackSources';
import { supabase } from '@/lib/customSupabaseClient';

/**
 * Detects missing fields in a given entity based on a schema.
 * @param {object} entity - The data object (e.g., a fighter or team).
 * @param {Array<string>} requiredFields - A list of fields that must be present.
 * @returns {Array<string>} A list of missing fields.
 */
const detectMissingData = (entity, requiredFields) => {
  const missing = [];
  for (const field of requiredFields) {
    if (entity[field] === null || typeof entity[field] === 'undefined' || entity[field] === '') {
      missing.push(field);
    }
  }
  return missing;
};

/**
 * Reconstructs missing data using statistical inference (stub).
 * In a real implementation, this would use more advanced techniques.
 * @param {object} entity - The entity with missing data.
 * @param {Array<string>} missingFields - The fields that are missing.
 * @returns {object} The entity with inferred data for the missing fields.
 */
const reconstructMissingData = (entity, missingFields) => {
  const reconstructed = { ...entity };
  console.log(`Reconstructing data for ${entity.name}: Missing ${missingFields.join(', ')}`);

  // Simple statistical inference: use averages or defaults.
  if (missingFields.includes('winRate')) reconstructed.winRate = 50;
  if (missingFields.includes('strikeAccuracy')) reconstructed.strikeAccuracy = 40;
  if (missingFields.includes('knockoutPower')) reconstructed.knockoutPower = 30;
  if (missingFields.includes('recentForm')) reconstructed.recentForm = ['draw', 'draw', 'draw', 'draw', 'draw'];

  return reconstructed;
};

/**
 * Marks an item as incomplete in the Supabase database for manual review.
 * @param {object} report - The report containing details about the incomplete item.
 */
const markIncompleteItem = async (report) => {
  const { error } = await supabase.from('incomplete_items').insert({
    sport: report.sport,
    entity_type: report.entityType,
    entity_id: report.entityId,
    entity_name: report.entityName,
    missing_fields: report.missingFields,
    fallback_source_used: report.fallbackSource,
  });

  if (error) {
    console.error('Error marking incomplete item:', error);
  }
};

/**
 * The main data reinforcement pipeline for a single entity.
 * @param {object} entity - The entity to process.
 * @param {string} entityType - The type of entity ('fighter', 'team').
 * @param {Array<string>} requiredFields - The fields required for this entity type.
 * @param {string} sport - The sport context.
 * @returns {{entity: object, wasReinforced: boolean, missingFields: Array}}
 */
export const reinforceEntity = (entity, entityType, requiredFields, sport) => {
  let missingFields = detectMissingData(entity, requiredFields);
  if (missingFields.length === 0) {
    return { entity, wasReinforced: false, missingFields: [] };
  }

  console.log(`Reinforcing ${entityType} ${entity.name}. Missing: ${missingFields.join(', ')}`);

  // 1. Try to query fallback sources
  const { data: fallbackData, source } = queryFallbackSources(entity.name, entityType, sport);
  let reinforcedEntity = { ...fallbackData, ...entity }; // Original data takes precedence

  // 2. Re-check for missing data
  missingFields = detectMissingData(reinforcedEntity, requiredFields);
  if (missingFields.length === 0) {
    console.log(`Data for ${entity.name} completed from fallback source: ${source}`);
    return { entity: reinforcedEntity, wasReinforced: true, missingFields: [] };
  }

  // 3. If still missing, try to reconstruct
  reinforcedEntity = reconstructMissingData(reinforcedEntity, missingFields);
  
  // 4. Mark for manual review
  markIncompleteItem({
    sport,
    entityType,
    entityId: entity.id || 'unknown',
    entityName: entity.name,
    missingFields,
    fallbackSource: source || 'statistical_inference',
  });

  return { entity: reinforcedEntity, wasReinforced: true, missingFields };
};