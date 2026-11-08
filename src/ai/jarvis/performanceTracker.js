/**
 * Tracks the performance of JARVIS's recommendations over time.
 * This would integrate with a database table.
 */
class PerformanceTracker {
  constructor() {
    // In a real app, this would be loaded from a DB.
    this.history = []; 
  }

  /**
   * Logs a completed bet to track performance.
   * @param {object} opportunity - The opportunity object.
   * @param {string} result - The outcome of the event ('WIN' or 'LOSS').
   */
  logResult(opportunity, result) {
    const { recommendation } = opportunity;
    const pnl = result === 'WIN' ? recommendation.stake * (recommendation.decimalOdds - 1) : -recommendation.stake;
    
    this.history.push({
      eventId: opportunity.event.event_id,
      pick: recommendation.pick,
      stake: recommendation.stake,
      odds: recommendation.odds,
      result,
      pnl,
      timestamp: new Date().toISOString(),
    });
    console.log(`[JARVIS/PerformanceTracker] Logged result for ${opportunity.event.event_id}. P&L: $${pnl.toFixed(2)}`);
  }

  /**
   * Calculates overall performance metrics.
   * @returns {object} An object with performance stats.
   */
  getPerformance() {
    const totalBets = this.history.length;
    if (totalBets === 0) {
      return { totalBets: 0, winRate: 0, totalPnl: 0, roi: 0 };
    }
    
    const wins = this.history.filter(h => h.result === 'WIN').length;
    const totalPnl = this.history.reduce((sum, h) => sum + h.pnl, 0);
    const totalWagered = this.history.reduce((sum, h) => sum + h.stake, 0);

    return {
      totalBets,
      winRate: (wins / totalBets) * 100,
      totalPnl,
      roi: (totalPnl / totalWagered) * 100,
    };
  }
}

export const performanceTracker = new PerformanceTracker();