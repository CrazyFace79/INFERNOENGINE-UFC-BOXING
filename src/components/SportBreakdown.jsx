import React from 'react';
import { PieChart } from 'lucide-react';

const SportBreakdown = ({ data }) => {
  const totalBets = Object.values(data).reduce((sum, sport) => sum + sport.totalBets, 0);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
        <PieChart className="w-5 h-5 text-purple-400" />
        Performance by Sport
      </h3>
      <div className="space-y-4">
        {Object.entries(data).map(([sport, metrics]) => (
          <div key={sport}>
            <div className="flex justify-between items-center mb-1">
              <span className="capitalize font-semibold text-slate-300">{sport}</span>
              <span className={`font-mono text-sm ${metrics.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {metrics.pnl >= 0 ? '+' : ''}${metrics.pnl.toFixed(2)}
              </span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2.5">
              <div 
                className="bg-purple-600 h-2.5 rounded-full" 
                style={{ width: `${(metrics.totalBets / totalBets) * 100}%` }}
                title={`${metrics.totalBets} bets (${((metrics.totalBets / totalBets) * 100).toFixed(0)}%)`}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>{metrics.totalBets} bets</span>
                <span>Win Rate: {metrics.winRate.toFixed(1)}%</span>
            </div>
          </div>
        ))}
        {totalBets === 0 && (
            <div className="text-center text-slate-500 py-8">
                <p>No completed predictions to analyze.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default SportBreakdown;