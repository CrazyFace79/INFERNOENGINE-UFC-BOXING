/**
 * Intelligently enhances a set of mock data with more realistic stats.
 * This is a stub function to demonstrate the concept.
 * @param {Array<object>} mockData - The original array of mock data.
 * @param {string} entityType - The type of entity ('fighter', 'team').
 * @returns {Array<object>} The enhanced mock data.
 */
export const enhanceMockData = (mockData, entityType) => {
  console.log(`Enhancing mock data for ${entityType} (STUB)`);
  
  return mockData.map(entity => {
    const enhancedEntity = { ...entity };

    // Add random injuries to a small percentage of entities
    if (Math.random() < 0.1) {
      enhancedEntity.hasInjury = true;
    }

    // Generate a more realistic recent form trend
    enhancedEntity.recentForm = Array.from({ length: 5 }, () => {
      const rand = Math.random();
      if (rand < 0.6) return 'win';
      if (rand < 0.85) return 'loss';
      return 'draw';
    });

    return enhancedEntity;
  });
};