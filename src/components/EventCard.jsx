import React from 'react';
import { formatDate, formatAmericanOdds } from '@/utils/formatters';
import { Shield } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const EventCard = ({ event, sport }) => {
  const { toast } = useToast();

  const handlePredict = () => {
    toast({
      title: "Feature Not Implemented",
      description: "🚧 This feature isn't implemented yet—but don't worry! You can request it in your next prompt! 🚀",
    });
  };

  if (!event) {
    return (
      <div className="bg-slate-800/50 p-4 rounded-lg animate-pulse h-36"></div>
    );
  }

  const { home_team, away_team, commence_time, bookmakers } = event;
  const bookmaker = bookmakers?.[0];
  const homeOdds = bookmaker?.markets?.[0]?.outcomes?.find(o => o.name === home_team)?.price;
  const awayOdds = bookmaker?.markets?.[0]?.outcomes?.find(o => o.name === away_team)?.price;

  return (
    <div className="bg-slate-800/50 border border-slate-700 p-4 rounded-lg flex flex-col justify-between hover:border-purple-500 transition-colors">
      <div>
        <div className="flex justify-between items-center text-xs text-slate-400 mb-2">
          <span>{(sport || '').replace('_', ' ').toUpperCase()}</span>
          <span>{formatDate(commence_time, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        <div className="flex justify-between items-center mb-4">
          <div className="flex-1 text-center">
            <p className="font-bold text-base text-white truncate">{home_team || 'N/A'}</p>
            {homeOdds && <p className="text-cyan-400 font-semibold">{formatAmericanOdds(homeOdds)}</p>}
          </div>
          <div className="px-2 text-slate-500">
            <Shield className="w-5 h-5" />
          </div>
          <div className="flex-1 text-center">
            <p className="font-bold text-base text-white truncate">{away_team || 'N/A'}</p>
            {awayOdds && <p className="text-cyan-400 font-semibold">{formatAmericanOdds(awayOdds)}</p>}
          </div>
        </div>
      </div>
      <Button onClick={handlePredict} size="sm" variant="outline" className="w-full">
        {tt("Analizar")}
      </Button>
    </div>
  );
};

export default EventCard;