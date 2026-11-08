import React from 'react';
import { Helmet } from 'react-helmet';
import { usePremium } from '@/hooks/usePremium';
import UpgradePrompt from '@/components/UpgradePrompt';
import LoadingState from '@/components/LoadingState';
import { FileDown } from 'lucide-react';

const ExportPage = () => {
  const { isPremium, loading } = usePremium();

  if (loading) {
    return <LoadingState />;
  }

  if (!isPremium) {
    return <UpgradePrompt featureName="Export Predictions" />;
  }

  return (
    <>
      <Helmet>
        <title>Export Predictions - God Mode Analyzer</title>
        <meta name="description" content="Export your prediction history to CSV or PDF." />
      </Helmet>
      <div className="p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-teal-500 rounded-lg flex items-center justify-center">
            <FileDown className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-white">Export Predictions</h1>
            <p className="text-slate-400">Download your prediction history for offline analysis.</p>
          </div>
        </div>
        <div className="text-center text-slate-400 p-12 bg-slate-900 rounded-lg border border-slate-800">
          <p>Export functionality coming soon!</p>
        </div>
      </div>
    </>
  );
};

export default ExportPage;