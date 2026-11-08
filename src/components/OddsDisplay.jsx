import React from 'react';
import { Crown, BadgePercent } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';

// Mock data as the odds services are not fully integrated yet
const mockOddsData = {
  competitor_a: {
    draftkings: -110,
    fanduel: -112,
    betmgm: -105,
    pinnacle: -108,
  },
  competitor_b: {
    draftkings: -110,
    fanduel: -108,
    betmgm: -115,
    pinnacle: -112,
  },
};

const OddsDisplay = ({ event }) => {
  const { t } = useLanguage();

  // In a real implementation, you'd use a hook like useOdds(event.id)
  // For now, we use mock data.
  const oddsData = mockOddsData;

  const findBestOdds = (oddsObject) => {
    if (!oddsObject) return null;
    let bestOdds = -Infinity;
    let bestBook = '';
    for (const [book, odds] of Object.entries(oddsObject)) {
      if (odds > bestOdds) {
        bestOdds = odds;
        bestBook = book;
      }
    }
    return { book: bestBook, odds: bestOdds };
  };

  const bestOddsA = findBestOdds(oddsData.competitor_a);
  const bestOddsB = findBestOdds(oddsData.competitor_b);

  const sportsbookLogos = {
    draftkings: '/logos/draftkings.svg', // Assuming logos are in public/logos
    fanduel: '/logos/fanduel.svg',
    betmgm: '/logos/betmgm.svg',
    pinnacle: '/logos/pinnacle.svg',
  };

  const renderOddsForCompetitor = (competitorOdds, best) => {
    return Object.entries(competitorOdds).map(([book, odds]) => (
      <div
        key={book}
        className={`flex justify-between items-center p-3 rounded-md transition-all ${
          book === best.book ? 'bg-green-500/20 border border-green-500' : 'bg-slate-800'
        }`}
      >
        <div className="flex items-center gap-2">
          {sportsbookLogos[book] && <img src={sportsbookLogos[book]} alt={book} className="w-5 h-5"/>}
          <span className="capitalize font-medium text-slate-300">{book}</span>
        </div>
        <span className={`font-bold ${book === best.book ? 'text-green-400' : 'text-white'}`}>
          {odds > 0 ? `+${odds}` : odds}
        </span>
      </div>
    ));
  };


  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mt-6">
      <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <BadgePercent className="w-6 h-6 text-purple-400" />
        Market Odds
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Competitor A */}
        <div>
          <div className="flex justify-between items-center mb-3">
             <p className="font-semibold text-white">{event?.competitor_a || 'Competitor A'}</p>
             <div className="flex items-center gap-1 text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded-full font-bold">
                <Crown className="w-3 h-3"/>
                <span>Best: {bestOddsA?.book} ({bestOddsA?.odds > 0 ? `+${bestOddsA?.odds}` : bestOddsA?.odds})</span>
             </div>
          </div>
          <div className="space-y-2">
            {oddsData.competitor_a && renderOddsForCompetitor(oddsData.competitor_a, bestOddsA)}
          </div>
        </div>
        
        {/* Competitor B */}
        <div>
          <div className="flex justify-between items-center mb-3">
             <p className="font-semibold text-white">{event?.competitor_b || 'Competitor B'}</p>
             <div className="flex items-center gap-1 text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded-full font-bold">
                <Crown className="w-3 h-3"/>
                <span>Best: {bestOddsB?.book} ({bestOddsB?.odds > 0 ? `+${bestOddsB?.odds}` : bestOddsB?.odds})</span>
             </div>
          </div>
          <div className="space-y-2">
            {oddsData.competitor_b && renderOddsForCompetitor(oddsData.competitor_b, bestOddsB)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OddsDisplay;