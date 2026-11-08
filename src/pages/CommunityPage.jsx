import React from 'react';
import { Helmet } from 'react-helmet';
import { Users } from 'lucide-react';
import { Button } from '@/components/ui/button';

const CommunityPage = () => {
  const handleNotImplemented = () => {
    alert("This feature is not implemented yet.");
  };

  return (
    <>
      <Helmet>
        <title>Community Hub - God Mode Analyzer</title>
        <meta name="description" content="Share predictions and discuss with the community." />
      </Helmet>
      <div className="p-8 space-y-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Users className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-white">Community Hub</h1>
            <p className="text-slate-400">Share predictions, join discussions, and climb the leaderboard.</p>
          </div>
        </div>
        <div className="text-center text-slate-400 p-20 bg-slate-900 rounded-lg border border-slate-800">
          <h2 className="text-2xl font-bold text-white mb-4">Coming Soon!</h2>
          <p className="mb-6">The community hub is under construction. Soon you'll be able to share your insights and compete with other analysts.</p>
          <Button onClick={handleNotImplemented}>Notify Me When It's Ready</Button>
        </div>
      </div>
    </>
  );
};

export default CommunityPage;