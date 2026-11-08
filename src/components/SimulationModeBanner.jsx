import React from 'react';
import { motion } from 'framer-motion';
import { TestTube } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';

const SimulationModeBanner = ({ isVisible }) => {
  const { t } = useLanguage();
  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-500/30 rounded-lg p-4 flex items-center gap-4"
    >
      <div className="w-10 h-10 flex items-center justify-center bg-purple-500/20 rounded-lg">
        <TestTube className="w-5 h-5 text-purple-400" />
      </div>
      <div>
        <h3 className="font-bold text-white">{t('simulationMode')}</h3>
        <p className="text-sm text-slate-400">{t('simulationModeDesc')}</p>
      </div>
    </motion.div>
  );
};

export default SimulationModeBanner;