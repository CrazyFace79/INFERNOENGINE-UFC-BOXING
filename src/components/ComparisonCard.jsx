import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

const ComparisonCard = ({ entity1, entity2, stats, type = 'fighter' }) => {
  const renderStat = (label, value1, value2) => {
    const diff = value1 - value2;
    const isEntity1Better = diff > 0;
    
    return (
      <div className="space-y-2">
        <div className="flex justify-between items-center text-xs text-slate-400">
          <span>{label}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-slate-800 rounded-full h-2 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${value1}%` }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="h-full bg-gradient-to-r from-blue-500 to-blue-600"
            />
          </div>
          <span className="text-sm font-medium text-white w-12 text-right">{value1}%</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-slate-800 rounded-full h-2 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${value2}%` }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="h-full bg-gradient-to-r from-purple-500 to-purple-600"
            />
          </div>
          <span className="text-sm font-medium text-white w-12 text-right">{value2}%</span>
        </div>
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-slate-900 border border-slate-800 rounded-xl p-6"
    >
      <div className="flex justify-between items-start mb-6">
        <div className="flex-1">
          <h3 className="text-lg font-bold text-white mb-1">{entity1.name}</h3>
          <p className="text-sm text-slate-400">{entity1.record || entity1.winRate + '% Win Rate'}</p>
        </div>
        <div className="text-center px-4">
          <span className="text-xs text-slate-500 uppercase tracking-wider">VS</span>
        </div>
        <div className="flex-1 text-right">
          <h3 className="text-lg font-bold text-white mb-1">{entity2.name}</h3>
          <p className="text-sm text-slate-400">{entity2.record || entity2.winRate + '% Win Rate'}</p>
        </div>
      </div>

      <div className="space-y-4">
        {stats.map((stat, index) => (
          <div key={index}>
            {renderStat(stat.label, stat.value1, stat.value2)}
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default ComparisonCard;