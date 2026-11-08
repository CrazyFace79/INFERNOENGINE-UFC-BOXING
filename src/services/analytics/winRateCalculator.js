/**
 * Service to calculate overall win rate, ROI, and profit/loss.
 */
class WinRateCalculator {
    /**
     * Calculates key performance indicators from a list of predictions.
     * @param {Array<object>} completedPredictions - A list of predictions that have an outcome.
     * @returns {{winRate: number, roi: number, totalPnl: number, totalBets: number, totalWagered: number}}
     */
    calculate(completedPredictions) {
        if (!completedPredictions || completedPredictions.length === 0) {
            return { winRate: 0, roi: 0, totalPnl: 0, totalBets: 0, totalWagered: 0 };
        }

        const totalBets = completedPredictions.length;
        const wins = completedPredictions.filter(p => p.outcome === 'WIN').length;
        const totalPnl = completedPredictions.reduce((sum, p) => sum + (p.profit_loss || 0), 0);
        const totalWagered = completedPredictions.reduce((sum, p) => sum + (p.recommendation?.stake || 0), 0);

        const winRate = totalBets > 0 ? (wins / totalBets) * 100 : 0;
        const roi = totalWagered > 0 ? (totalPnl / totalWagered) * 100 : 0;

        return { winRate, roi, totalPnl, totalBets, totalWagered };
    }
}

export const winRateCalculator = new WinRateCalculator();