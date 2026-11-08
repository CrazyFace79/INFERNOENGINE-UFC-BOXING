import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/utils/formatters';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const SportEventList = ({ events, onAnalyze, sport }) => {
  return (
    <div className="space-y-4">
      {events.map((event, index) => (
        <motion.div
          key={event.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
          className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-blue-500/50 transition-all"
        >
          <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
            <div className="flex-1">
              <h3 className="text-xl font-bold text-white mb-2">
                {event.name || `${event.competitor_a?.name} vs ${event.competitor_b?.name}`}
              </h3>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-400">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{formatDate(event.date)}</span>
                </div>
                {event.location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    <span>{event.location}</span>
                  </div>
                )}
                {event.league && (
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>{event.league}</span>
                  </div>
                )}
              </div>
            </div>
            <Button
              onClick={() => onAnalyze(event)}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 self-start sm:self-center"
            >
              {tt('Analizar')}
            </Button>
          </div>

          {sport === 'ufc' && event.fights && (
            <div className="space-y-2 pt-4 mt-4 border-t border-slate-800">
              {event.fights.slice(0, 1).map((fight) => (
                <div key={fight.id} className="flex items-center justify-between text-sm">
                  <span className="text-slate-300">
                    {fight.competitor_a.name} vs {fight.competitor_b.name}
                  </span>
                  <span className="text-slate-500">{fight.weightClass}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      ))}
    </div>
  );
};

export default SportEventList;