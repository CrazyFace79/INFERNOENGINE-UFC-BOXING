import React from 'react';
import { Helmet } from 'react-helmet';
import { HardHat as Hockey, Construction } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';

const NHLAnalyzer = () => {
  const { t } = useLanguage();

  return (
    <>
      <Helmet>
        <title>{t('nhl')} - {t('godMode')}</title>
        <meta name="description" content={`${t('nhl')} ${t('analyzerComingSoon').toLowerCase()}`} />
      </Helmet>
      <div className="p-8 space-y-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-sky-400 to-gray-500 rounded-lg flex items-center justify-center">
            <Hockey className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-white">{t('nhl')}</h1>
            <p className="text-slate-400">{t('analyzerComingSoon')}</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center min-h-[500px] flex flex-col items-center justify-center">
          <Construction className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">{t('comingSoon')}</h2>
          <p className="text-slate-400 max-w-md">
            {t('analyzerComingSoon')}
          </p>
        </div>
      </div>
    </>
  );
};

export default NHLAnalyzer;