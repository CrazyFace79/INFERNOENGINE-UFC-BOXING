import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import { formatDate, formatCurrency, formatPercentage } from '@/utils/formatters';

const HistoryTable = ({ predictions }) => {
  const getStatusIcon = (status) => {
    switch (status) {
      case 'won':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'lost':
        return <XCircle className="w-5 h-5 text-red-400" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'won':
        return 'text-green-400';
      case 'lost':
        return 'text-red-400';
      default:
        return 'text-yellow-400';
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-800 border-b border-slate-700">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                Sport
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                Event
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                Recommendation
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                Probability
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                Stake
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                EV
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {predictions.map((pred, index) => (
              <motion.tr
                key={pred.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: index * 0.05 }}
                className="hover:bg-slate-800/50 transition-colors"
              >
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                  {formatDate(pred.created_at)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 text-xs font-medium bg-blue-500/20 text-blue-400 rounded-full uppercase">
                    {pred.sport}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-white font-medium">
                  {pred.event_name}
                </td>
                <td className="px-6 py-4 text-sm text-white font-medium">
                  {pred.recommendation.participant || pred.recommendation.fighter || pred.recommendation.team}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                  {formatPercentage(pred.recommendation.probability)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-white font-medium">
                  {formatCurrency(pred.recommendation.recommendedStake)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span className={pred.recommendation.ev > 0 ? 'text-green-400' : 'text-red-400'}>
                    {formatCurrency(pred.recommendation.ev)}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(pred.status)}
                    <span className={`text-sm font-medium ${getStatusColor(pred.status)} capitalize`}>
                      {pred.status}
                    </span>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {predictions.length === 0 && (
        <div className="text-center py-12">
          <p className="text-slate-400">No predictions yet. Start analyzing events!</p>
        </div>
      )}
    </div>
  );
};

export default HistoryTable;