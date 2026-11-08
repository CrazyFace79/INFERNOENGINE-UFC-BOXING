import { createContentHash } from './dataVersioning.ts';

/**
 * Normalizes a raw UFC event object from the API into our database schema.
 * @param rawEvent - The raw event object.
 * @returns A normalized event object ready for upserting.
 */
export function normalizeUfcEvent(rawEvent: any) {
  const normalized = {
    api_event_id: rawEvent.id_event,
    event_name: rawEvent.event_name,
    event_date: new Date(rawEvent.event_date).toISOString(),
    sport: 'ufc',
    location: rawEvent.location,
    // Add other fields as necessary
  };
  
  // Add a content hash for versioning
  return {
    ...normalized,
    content_hash: createContentHash(normalized),
  };
}

// Add other normalization functions here, e.g., normalizeFootballMatch, normalizeNbaGame