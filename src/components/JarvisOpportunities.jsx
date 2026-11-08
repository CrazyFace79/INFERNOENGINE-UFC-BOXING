import React from 'react';
import { motion } from 'framer-motion';
import { List } from 'lucide-react';
import JarvisVerdict from '@/components/JarvisVerdict';
import JarvisRecommendation from '@/components/JarvisRecommendation';
import JarvisExplanation from '@/components/JarvisExplanation';

const JarvisOpportunities = ({ opportunities, onSelect, selectedId }) => {
  if (!opportunities || opportunities.length === 0) {
    return (
      <div className="text-center py-20 text-slate-500">
        <p>JARVIS is scanning the markets...</p>
        <p className="text-sm">No high-value opportunities detected at this moment.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 px-1">
        <List className="w-6 h-6 text-purple-400"/>
        <h2 className="text-2xl font-bold text-white">Top Opportunities Detected</h2>
      </div>
      {opportunities.map((opp, index) => (
        <motion.div
          key={opp.event.event_id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
          className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden cursor-pointer"
          onClick={() => onSelect(opp.event.event_id)}
        >
          <JarvisVerdict opportunity={opp} />
          {selectedId === opp.event.event_id && (
             <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1}}>
                <div className="p-4 border-t border-slate-800">
                    <JarvisRecommendation recommendation={opp.recommendation} />
                    <JarvisExplanation explanation={opp.explanation} />
                </div>
            </motion.div>
          )}
        </motion.div>
      ))}
    </div>
  );
};

export default JarvisOpportunities;