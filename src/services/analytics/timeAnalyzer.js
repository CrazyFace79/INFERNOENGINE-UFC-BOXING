/**
 * Service to analyze performance over time and prepare data for charting.
 */
class TimeAnalyzer {
    /**
     * Generates data for a cumulative profit chart.
     * @param {Array<object>} completedPredictions - Predictions sorted by date.
     * @returns {Array<object>} An array of {date, cumulativeProfit} objects.
     */
    analyze(completedPredictions) {
        let cumulativeProfit = 0;
        return completedPredictions.map(pred => {
            cumulativeProfit += pred.profit_loss || 0;
            return {
                date: pred.created_at,
                cumulativeProfit: cumulativeProfit,
            };
        });
    }
}

export const timeAnalyzer = new TimeAnalyzer();