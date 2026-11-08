import { winRateCalculator } from './winRateCalculator';

/**
 * Service to analyze performance broken down by sport.
 */
class SportAnalyzer {
    /**
     * Calculates performance metrics for each sport.
     * @param {Array<object>} completedPredictions - A list of predictions with outcomes.
     * @returns {object} An object where keys are sports and values are their performance metrics.
     */
    analyze(completedPredictions) {
        const bySport = completedPredictions.reduce((acc, pred) => {
            if (!acc[pred.sport]) {
                acc[pred.sport] = [];
            }
            acc[pred.sport].push(pred);
            return acc;
        }, {});

        const sportMetrics = {};
        for (const sport in bySport) {
            sportMetrics[sport] = winRateCalculator.calculate(bySport[sport]);
        }

        return sportMetrics;
    }
}

export const sportAnalyzer = new SportAnalyzer();