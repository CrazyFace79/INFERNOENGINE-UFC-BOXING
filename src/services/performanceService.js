import { winRateCalculator } from './analytics/winRateCalculator';
import { sportAnalyzer } from './analytics/sportAnalyzer';
import { streakAnalyzer } from './analytics/streakAnalyzer';
import { timeAnalyzer } from './analytics/timeAnalyzer';

/**
 * Main service to orchestrate all performance and analytics calculations.
 */
class PerformanceService {
    /**
     * Calculates all relevant metrics from a list of predictions.
     * @param {Array<object>} predictions - All predictions (pending and completed).
     * @returns {object} A comprehensive object with all analytics metrics.
     */
    calculateAllMetrics(predictions) {
        // Filter for only completed predictions for most calculations
        const completed = predictions
            .filter(p => p.status === 'COMPLETED' && p.outcome)
            .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

        const overallMetrics = winRateCalculator.calculate(completed);
        const bySport = sportAnalyzer.analyze(completed);
        const streak = streakAnalyzer.analyze(completed);
        const profitChartData = timeAnalyzer.analyze(completed);

        return {
            overallMetrics,
            bySport,
            streak,
            profitChartData,
        };
    }
}

export const performanceService = new PerformanceService();