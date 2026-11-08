import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, TrendingUp, DollarSign } from 'lucide-react';
import { formatCurrency, formatPercentage } from '@/utils/formatters';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const PredictionResultCard = ({ prediction }) => {
  if (!prediction) {
    return null;
  }
  const isPositiveEV = prediction.ev > 0;
  const shouldBet = prediction.kelly > 0;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.01 }}
      className={`bg-gradient-to-br ${
        shouldBet 
          ? 'from-green-900/20 to-green-800/20 border-green-500/30' 
          : 'from-slate-900 to-slate-800 border-slate-700'
      } border rounded-xl p-6 transition-all`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-white mb-2">
            {prediction.participant || prediction.fighter || prediction.team}
          </h3>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-400" />
              <span className="text-sm text-slate-300">
                {formatPercentage(prediction.probability)} {tt('prob. de victoria')}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-green-400" />
              <span className="text-sm text-slate-300">
                {tt('Cuota')}: {prediction.odds.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
        {shouldBet ? (
          <CheckCircle className="w-8 h-8 text-green-400" />
        ) : (
          <XCircle className="w-8 h-8 text-slate-500" />
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-800/50 rounded-lg p-3">
          <p className="text-xs text-slate-400 mb-1">{tt("Valor esperado")}</p>
          <p className={`text-lg font-bold ${
            isPositiveEV ? 'text-green-400' : 'text-red-400'
          }`}>
            {isPositiveEV ? '+' : ''}{formatCurrency(prediction.ev)}
          </p>
        </div>
        
        <div className="bg-slate-800/50 rounded-lg p-3">
          <p className="text-xs text-slate-400 mb-1">{tt("Stake Kelly")}</p>
          <p className="text-lg font-bold text-white">
            {formatCurrency(prediction.recommendedStake)}
          </p>
        </div>
        
        <div className="bg-slate-800/50 rounded-lg p-3">
          <p className="text-xs text-slate-400 mb-1">{tt("Ventaja")}</p>
          <p className={`text-lg font-bold ${
            prediction.edge > 0 ? 'text-green-400' : 'text-red-400'
          }`}>
            {formatPercentage(prediction.edge)}
          </p>
        </div>
        
        <div className="bg-slate-800/50 rounded-lg p-3">
          <p className="text-xs text-slate-400 mb-1">{tt("Confianza")}</p>
          <p className="text-lg font-bold text-white">
            {formatPercentage(prediction.confidence)}
          </p>
        </div>
      </div>

      {shouldBet && (
        <div className="mt-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
          <p className="text-sm text-green-400 font-medium">
            ✓ Recommended Bet - Positive Expected Value
          </p>
        </div>
      )}
    </motion.div>
  );
};

export default PredictionResultCard;