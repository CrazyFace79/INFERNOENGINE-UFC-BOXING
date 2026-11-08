import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const RiskCard = ({ riskScore, riskLevel, riskColor, factors }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 rounded-xl p-6 hover:border-orange-500/50 transition-all"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-white mb-1">{tt("Riesgo")}</h3>
          <p className="text-sm text-slate-400">{tt("Nivel de riesgo")}</p>
        </div>
        <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center">
          <AlertTriangle className="w-5 h-5 text-orange-400" />
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <span className={`text-3xl font-bold ${riskColor}`}>
              {riskLevel}
            </span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${riskScore * 100}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className={`h-full ${
                riskScore < 0.3 ? 'bg-green-500' :
                riskScore < 0.6 ? 'bg-yellow-500' :
                'bg-red-500'
              }`}
            />
          </div>
        </div>

        <div className="space-y-2 pt-4 border-t border-slate-700">
          <p className="text-xs text-slate-400 uppercase tracking-wider mb-2">{tt("Factores de riesgo")}</p>
          {Object.entries(factors || {}).map(([key, value]) => (
            <div key={key} className="flex justify-between items-center">
              <span className="text-sm text-slate-300 capitalize">
                {key.replace(/([A-Z])/g, ' $1').trim()}
              </span>
              <span className={`text-sm font-medium ${
                value < 0.1 ? 'text-green-400' :
                value < 0.2 ? 'text-yellow-400' :
                'text-red-400'
              }`}>
                {(value * 100).toFixed(0)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default RiskCard;