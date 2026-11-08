import React from 'react';
import { motion } from 'framer-motion';
import { Calculator } from 'lucide-react';
import { formatCurrency, formatPercentage } from '@/utils/formatters';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const KellyCard = ({ kelly, recommendedStake, bankroll, fraction }) => {
  const shouldBet = kelly > 0;
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      className="bg-gradient-to-br from-blue-900/20 to-purple-900/20 border border-blue-500/30 rounded-xl p-6 hover:border-blue-500/50 transition-all"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-white mb-1">{tt("Criterio de Kelly")}</h3>
          <p className="text-sm text-slate-400">{tt("Stake óptimo")}</p>
        </div>
        <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
          <Calculator className="w-5 h-5 text-blue-400" />
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex items-end gap-2 mb-2">
            <span className={`text-4xl font-bold ${
              shouldBet ? 'text-blue-400' : 'text-slate-400'
            }`}>
              {formatCurrency(recommendedStake)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-lg font-semibold ${
              shouldBet ? 'text-blue-400' : 'text-slate-400'
            }`}>
              {formatPercentage(kelly)}
            </span>
            <span className="text-sm text-slate-400">{tt("de la banca")}</span>
          </div>
        </div>

        <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(kelly * 100, 100)}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-700">
          <div>
            <p className="text-xs text-slate-400 mb-1">{tt("Banca")}</p>
            <p className="text-lg font-semibold text-white">
              {formatCurrency(bankroll)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">{tt("Fracción")}</p>
            <p className="text-lg font-semibold text-white">
              {(fraction * 100).toFixed(0)}%
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default KellyCard;