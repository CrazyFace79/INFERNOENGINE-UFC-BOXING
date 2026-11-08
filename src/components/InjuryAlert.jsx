import React from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, Info } from 'lucide-react';

const InjuryAlert = ({ competitorName }) => {
  if (!competitorName) return null;

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-4 flex items-center gap-4 my-4"
    >
      <div className="w-10 h-10 flex items-center justify-center bg-orange-500/20 rounded-lg flex-shrink-0">
        <ShieldAlert className="w-5 h-5 text-orange-400" />
      </div>
      <div>
        <h3 className="font-bold text-orange-300">Injury Alert</h3>
        <p className="text-sm text-slate-300">
          An injury has been reported for <span className="font-semibold text-white">{competitorName}</span>. This may impact performance and the prediction's reliability.
        </p>
      </div>
    </motion.div>
  );
};

export default InjuryAlert;