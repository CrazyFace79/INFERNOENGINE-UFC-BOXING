/**
 * Analyzes the stylistic matchup between competitors (e.g., Striker vs. Grappler).
 */
class StyleMatchupAnalyzer {
  /**
   * Analyzes the matchup based on predefined styles.
   * @param {string} styleA - The style of competitor A (e.g., 'STRIKER', 'GRAPPLER').
   * @param {string} styleB - The style of competitor B.
   * @returns {{factor: number, narrative: string}} An adjustment factor and narrative.
   */
  analyze(styleA, styleB) {
    const matchupMatrix = {
      'STRIKER': { 'GRAPPLER': -0.05, 'STRIKER': 0 }, // Striker slight disadvantage vs grappler
      'GRAPPLER': { 'STRIKER': 0.05, 'GRAPPLER': 0 }, // Grappler slight advantage vs striker
      'ALL_ROUNDER': { 'STRIKER': 0.01, 'GRAPPLER': -0.01 },
    };

    const factor = matchupMatrix[styleA]?.[styleB] || 0;
    
    let narrative = "Styles are evenly matched.";
    if (factor > 0.03) {
      narrative = `${styleA} has a stylistic advantage over ${styleB}.`;
    } else if (factor < -0.03) {
      narrative = `${styleB} has a stylistic advantage over ${styleA}.`;
    }

    return { factor, narrative };
  }
}

export const styleMatchupAnalyzer = new StyleMatchupAnalyzer();