import { dataVersioning } from './dataVersioning';

/**
 * Standardizes a single record based on its type.
 * @param {object} record - The raw record from the API.
 * @param {string} type - The type of record (e.g., 'ufc_fighter', 'football_match').
 * @returns {object} The normalized record.
 */
export function normalizeRecord(record, type) {
  let normalized = { ...record };

  // Common normalizations
  if (normalized.date) {
    normalized.event_date = new Date(normalized.date).toISOString();
    delete normalized.date;
  }
  if (normalized.id) {
    normalized.api_id = normalized.id; // Preserve original API ID
  }

  // Type-specific normalizations
  switch (type) {
    case 'ufc_fighter':
      normalized = {
        ...normalized,
        full_name: `${record.first_name} ${record.last_name}`,
        nickname: record.nickname || null,
        // ... other fields
      };
      break;
    case 'football_match':
      normalized = {
        ...normalized,
        competitor_a: record.teams?.home?.name,
        competitor_b: record.teams?.away?.name,
        // ... other fields
      };
      break;
    // Add more cases for other sports
  }

  // Track version changes
  const versionedRecord = dataVersioning.createVersion(normalized, type);

  return versionedRecord;
}