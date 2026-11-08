import React from 'react';
import { motion } from 'framer-motion';
import { Info } from 'lucide-react';

const EmptyState = ({ icon, title, message }) => {
  const Icon = icon || Info;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center min-h-[400px] flex flex-col justify-center"
    >
      <Icon className="w-16 h-16 text-slate-600 mx-auto mb-4" />
      <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
      <p className="text-slate-400">{message}</p>
    </motion.div>
  );
};

export default EmptyState;