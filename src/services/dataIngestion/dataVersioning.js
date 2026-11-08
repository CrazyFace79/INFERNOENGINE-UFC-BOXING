import { v5 as uuidv5 } from 'uuid';

/**
 * A simple data versioning system to track changes.
 * In a real system, this might involve more complex logic like diffing.
 */
class DataVersioning {
  // A random but constant namespace for generating UUIDs
  NAMESPACE = 'a4b2a510-1b7b-4b8d-9c7a-3e5d6f7g8h9i';

  /**
   * Creates a version hash for a record.
   * @param {object} record - The data record.
   * @returns {string} A UUID representing the data version.
   */
  createVersionHash(record) {
    // Create a stable string representation of the object
    const stableString = JSON.stringify(Object.keys(record).sort().reduce(
      (obj, key) => { 
        obj[key] = record[key]; 
        return obj;
      }, 
      {}
    ));
    return uuidv5(stableString, this.NAMESPACE);
  }

  /**
   * Adds versioning information to a record.
   * @param {object} record - The normalized record.
   * @param {string} type - The type of record.
   * @returns {object} The record with versioning info.
   */
  createVersion(record, type) {
    const versionHash = this.createVersionHash(record);
    return {
      ...record,
      version_hash: versionHash,
      last_updated_at: new Date().toISOString(),
    };
  }
}

export const dataVersioning = new DataVersioning();