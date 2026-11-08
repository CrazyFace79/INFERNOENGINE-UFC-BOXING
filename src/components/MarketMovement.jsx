import React from 'react';
import { TrendingUp, Info } from 'lucide-react';

const MarketMovement = () => {
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 mt-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-cyan-400" />
          Market Movement
        </h3>
        <p className="text-sm text-slate-400">Last 24h</p>
      </div>
      <div className="h-48 flex items-center justify-center text-center text-slate-500 bg-slate-900/50 rounded-md">
        <div className="flex flex-col items-center gap-2">
            <Info className="w-8 h-8"/>
            <p>Odds movement chart will be displayed here.</p>
            <p className="text-xs">Feature not yet implemented.</p>
        </div>
      </div>
    </div>
  );
};

export default MarketMovement;