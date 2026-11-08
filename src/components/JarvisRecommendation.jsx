import React from 'react';
import { Target, DollarSign, TrendingUp } from 'lucide-react';

const JarvisRecommendation = ({ recommendation }) => {
  if (!recommendation) return null;
  
  return (
    <div className="bg-slate-800/70 p-4 rounded-lg">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div className="flex flex-col items-center justify-center">
                <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
                    <Target className="w-4 h-4"/>
                    <span>Pick</span>
                </div>
                <p className="font-bold text-lg text-white">{recommendation.pick}</p>
                 <p className="font-mono text-sm text-cyan-400">@{recommendation.odds > 0 ? `+${recommendation.odds}`: recommendation.odds}</p>
            </div>
            <div className="flex flex-col items-center justify-center">
                <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
                    <DollarSign className="w-4 h-4"/>
                    <span>Suggested Stake</span>
                </div>
                <p className="font-bold text-lg text-white">${recommendation.stake.toFixed(2)}</p>
                 <p className="text-xs text-slate-500">Based on your bankroll</p>
            </div>
            <div className="flex flex-col items-center justify-center">
                <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
                    <TrendingUp className="w-4 h-4"/>
                    <span>Potential Profit</span>
                </div>
                <p className="font-bold text-lg text-green-400">+${recommendation.potentialProfit.toFixed(2)}</p>
            </div>
        </div>
    </div>
  );
};

export default JarvisRecommendation;