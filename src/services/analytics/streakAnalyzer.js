/**
 * Service to analyze winning and losing streaks.
 */
class StreakAnalyzer {
    /**
     * Calculates the current winning or losing streak.
     * @param {Array<object>} completedPredictions - Predictions sorted by date.
     * @returns {{type: string, count: number}} The current streak.
     */
    analyze(completedPredictions) {
        if (completedPredictions.length === 0) {
            return { type: 'None', count: 0 };
        }

        const lastResult = completedPredictions[completedPredictions.length - 1].outcome;
        let streakCount = 0;

        for (let i = completedPredictions.length - 1; i >= 0; i--) {
            if (completedPredictions[i].outcome === lastResult) {
                streakCount++;
            } else {
                break;
            }
        }

        if (lastResult === 'WIN') {
            return { type: 'WIN', count: streakCount };
        } else if (lastResult === 'LOSS') {
            // Return as a negative number for losses
            return { type: 'LOSS', count: -streakCount };
        }
        
        return { type: 'None', count: 0 };
    }
}

export const streakAnalyzer = new StreakAnalyzer();