import React from 'react';
import { motion } from 'framer-motion';
import { Target } from 'lucide-react';
import { formatPercentage } from '@/utils/formatters';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const ProbabilityCard = ({ entity, probability, confidence, odds }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 rounded-xl p-6 hover:border-blue-500/50 transition-all"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-white mb-1">{entity}</h3>
          <p className="text-sm text-slate-400">{tt("Probabilidad de victoria")}</p>
        </div>
        <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
          <Target className="w-5 h-5 text-blue-400" />
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex items-end gap-2 mb-2">
            <span className="text-4xl font-bold text-white">
              {(probability * 100).toFixed(1)}
            </span>
            <span className="text-xl text-slate-400 mb-1">%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${probability * 100}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-700">
          <div>
            <p className="text-xs text-slate-400 mb-1">{tt("Confianza")}</p>
            <p className="text-lg font-semibold text-white">
              {formatPercentage(confidence)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">{tt("Cuota")}</p>
            <p className="text-lg font-semibold text-white">
              {odds.toFixed(2)}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ProbabilityCard;