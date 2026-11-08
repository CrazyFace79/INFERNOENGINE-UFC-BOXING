import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, AlertTriangle, Info } from 'lucide-react';

const DataQualityIndicator = ({ score, missingItemsCount }) => {
  let quality = {
    level: 'Excellent',
    color: 'text-green-400',
    bgColor: 'bg-green-500/20',
    borderColor: 'border-green-500/30',
    icon: <CheckCircle className="w-5 h-5" />,
    message: 'Data is complete and reliable.'
  };

  if (score < 50) {
    quality = {
      level: 'Poor',
      color: 'text-red-400',
      bgColor: 'bg-red-500/20',
      borderColor: 'border-red-500/30',
      icon: <AlertTriangle className="w-5 h-5" />,
      message: 'Significant data gaps. Predictions may be unreliable.'
    };
  } else if (score < 85) {
    quality = {
      level: 'Fair',
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-500/20',
      borderColor: 'border-yellow-500/30',
      icon: <AlertTriangle className="w-5 h-5" />,
      message: 'Some data is missing or inferred. Use caution.'
    };
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-lg p-4 flex items-start gap-4 my-4 ${quality.bgColor} ${quality.borderColor} border`}
    >
      <div className={`w-10 h-10 flex items-center justify-center rounded-lg flex-shrink-0 ${quality.color}`}>
        {quality.icon}
      </div>
      <div className="flex-grow">
        <div className="flex justify-between items-center mb-2">
          <h3 className={`font-bold ${quality.color}`}>Data Quality: {quality.level}</h3>
          <span className={`font-bold text-lg ${quality.color}`}>{score}%</span>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-2.5 mb-2">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${score}%` }}
            className={`h-2.5 rounded-full ${quality.color.replace('text-', 'bg-')}`}
          />
        </div>
        <p className="text-sm text-slate-400">{quality.message}</p>
        {missingItemsCount > 0 && (
            <p className="text-xs text-slate-500 mt-1">
                {missingItemsCount} missing data point{missingItemsCount > 1 ? 's' : ''} inferred from fallback sources.
            </p>
        )}
      </div>
    </motion.div>
  );
};

export default DataQualityIndicator;