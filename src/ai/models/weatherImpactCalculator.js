/**
 * Calculates the potential impact of weather on outdoor sports.
 */
class WeatherImpactCalculator {
  /**
   * Analyzes weather impact.
   * @param {string} sport - The sport being played (e.g., 'football', 'tennis').
   * @param {object} weatherData - e.g., { condition: 'Rain', temp_c: 5, wind_kph: 25 }.
   * @param {object} competitorA - Competitor A data, including style.
   * @param {object} competitorB - Competitor B data, including style.
   * @returns {{factor: number, narrative: string}} An adjustment factor and narrative.
   */
  analyze(sport, weatherData, competitorA, competitorB) {
    if (sport !== 'football' && sport !== 'tennis') {
      return { factor: 0, narrative: "Weather is not a factor for this sport." };
    }
    if (!weatherData) {
        return { factor: 0, narrative: "No weather data available." };
    }

    let factor = 0;
    let narrative = "Weather conditions are ideal.";

    // Example logic for football
    if (sport === 'football') {
      if (weatherData.condition === 'Rain' || weatherData.wind_kph > 20) {
        narrative = "Adverse weather may impact passing and kicking games.";
        // If one team is run-heavy and the other is pass-heavy, rain favors the run-heavy team.
        if (competitorA.style === 'RUN_HEAVY' && competitorB.style === 'PASS_HEAVY') {
          factor = 0.02; // Small boost for team A
        } else if (competitorB.style === 'RUN_HEAVY' && competitorA.style === 'PASS_HEAVY') {
          factor = -0.02; // Small boost for team B
        }
      }
    }
    
    return { factor, narrative };
  }
}

export const weatherImpactCalculator = new WeatherImpactCalculator();