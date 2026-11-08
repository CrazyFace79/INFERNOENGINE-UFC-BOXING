import React from 'react';
import { Helmet } from 'react-helmet';
import { Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';

const LeaderboardPage = () => {
  const handleNotImplemented = () => {
    alert("This feature is not implemented yet.");
  };

  return (
    <>
      <Helmet>
        <title>Leaderboard - God Mode Analyzer</title>
        <meta name="description" content="See who the top predictors are in the community." />
      </Helmet>
      <div className="p-8 space-y-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-amber-500 rounded-lg flex items-center justify-center">
            <Trophy className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-white">Leaderboard</h1>
            <p className="text-slate-400">Find out who has the highest win rate and profit.</p>
          </div>
        </div>
        <div className="text-center text-slate-400 p-20 bg-slate-900 rounded-lg border border-slate-800">
          <h2 className="text-2xl font-bold text-white mb-4">Climb to the Top!</h2>
          <p className="mb-6">The leaderboard is being built. Check back soon to see where you rank among the best.</p>
          <Button onClick={handleNotImplemented}>View Your Rank</Button>
        </div>
      </div>
    </>
  );
};

export default LeaderboardPage;