import React from 'react';
import { motion } from 'framer-motion';
import { Star, TrendingUp, Zap } from 'lucide-react';
import { formatPercentage, formatCurrency } from '@/utils/formatters';

const ValueOpportunity = ({ opportunity }) => {
  if (!opportunity) return null;

  const { participant, ev, odds, probability, event } = opportunity;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      className="bg-gradient-to-br from-yellow-500/10 via-yellow-500/5 to-yellow-500/10 border border-yellow-400/30 rounded-xl p-6 transition-all cursor-pointer shadow-lg hover:shadow-yellow-400/10"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Zap className="w-5 h-5 text-yellow-400" />
            <h3 className="text-lg font-bold text-yellow-400">Value Opportunity</h3>
          </div>
          <p className="text-sm text-slate-400">{event}</p>
        </div>
        <Star className="w-6 h-6 text-yellow-400" fill="currentColor" />
      </div>

      <div className="mb-4">
        <p className="text-2xl font-bold text-white">{participant}</p>
      </div>

      <div className="grid grid-cols-3 gap-4 text-center">
        <div className="bg-slate-800/50 p-3 rounded-lg">
          <p className="text-xs text-slate-400 mb-1">Model Probability</p>
          <p className="text-lg font-semibold text-white">{formatPercentage(probability)}</p>
        </div>
        <div className="bg-slate-800/50 p-3 rounded-lg">
          <p className="text-xs text-slate-400 mb-1">Market Odds</p>
          <p className="text-lg font-semibold text-white">{odds.toFixed(2)}</p>
        </div>
        <div className="bg-green-500/20 p-3 rounded-lg border border-green-500/30">
          <p className="text-xs text-green-300 mb-1">Positive EV</p>
          <p className="text-lg font-bold text-green-400">+{ev.toFixed(1)}%</p>
        </div>
      </div>
    </motion.div>
  );
};

export default ValueOpportunity;