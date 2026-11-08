/**
 * Manages bankroll and suggests appropriate bet sizes.
 */
class BankrollManager {
  /**
   * Calculates the bet size based on the Kelly fraction and user settings.
   * @param {number} kellyFraction - The raw fraction from the Kelly Criterion calculation (0 to 1).
   * @param {object} userSettings - User's settings including bankroll and Kelly fraction multiplier.
   * @returns {number} The suggested dollar amount to bet.
   */
  calculateBetSize(kellyFraction, userSettings) {
    if (!userSettings || !userSettings.bankroll) {
      return 0;
    }

    const { bankroll, kelly_fraction: userFraction } = userSettings;
    
    // Apply the user's risk preference (e.g., Quarter Kelly = 0.25)
    const adjustedKelly = kellyFraction * userFraction;
    
    const betSize = bankroll * adjustedKelly;
    
    // Return a rounded value for practicality
    return Math.round(betSize * 100) / 100;
  }
}

export const bankrollManager = new BankrollManager();