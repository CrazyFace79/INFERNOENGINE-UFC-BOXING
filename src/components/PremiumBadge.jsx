import React from 'react';
import { Sparkles } from 'lucide-react';

const PremiumBadge = ({ className = '' }) => {
  return (
    <div
      className={`inline-flex items-center gap-1.5 bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded-full text-xs font-bold ${className}`}
    >
      <Sparkles className="w-3 h-3" />
      <span>PRO</span>
    </div>
  );
};

export default PremiumBadge;