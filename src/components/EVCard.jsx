import React from 'react';
import { motion } from 'framer-motion';
import { DollarSign, TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency, formatPercentage } from '@/utils/formatters';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const EVCard = ({ ev, evPercentage, edge, valuePercentage }) => {
  const isPositive = ev > 0;
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      className={`bg-gradient-to-br ${
        isPositive 
          ? 'from-green-900/20 to-green-800/20 border-green-500/30' 
          : 'from-red-900/20 to-red-800/20 border-red-500/30'
      } border rounded-xl p-6 hover:border-opacity-50 transition-all`}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-white mb-1">{tt("Valor esperado")}</h3>
          <p className="text-sm text-slate-400">{tt('Por cada 100 € apostados')}</p>
        </div>
        <div className={`w-10 h-10 ${
          isPositive ? 'bg-green-500/20' : 'bg-red-500/20'
        } rounded-lg flex items-center justify-center`}>
          {isPositive ? (
            <TrendingUp className="w-5 h-5 text-green-400" />
          ) : (
            <TrendingDown className="w-5 h-5 text-red-400" />
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex items-end gap-2 mb-2">
            <span className={`text-4xl font-bold ${
              isPositive ? 'text-green-400' : 'text-red-400'
            }`}>
              {isPositive ? '+' : ''}{formatCurrency(ev)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-lg font-semibold ${
              isPositive ? 'text-green-400' : 'text-red-400'
            }`}>
              {isPositive ? '+' : ''}{evPercentage.toFixed(2)}%
            </span>
            <span className="text-sm text-slate-400">ROI</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-700">
          <div>
            <p className="text-xs text-slate-400 mb-1">{tt("Ventaja")}</p>
            <p className={`text-lg font-semibold ${
              edge > 0 ? 'text-green-400' : 'text-red-400'
            }`}>
              {formatPercentage(edge)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">{tt("Valor")}</p>
            <p className={`text-lg font-semibold ${
              valuePercentage > 0 ? 'text-green-400' : 'text-red-400'
            }`}>
              {valuePercentage > 0 ? '+' : ''}{valuePercentage.toFixed(1)}%
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default EVCard;