import React from 'react';
import { Helmet } from 'react-helmet';
import { History as HistoryIcon, ShieldAlert } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';

const History = () => {
  const { t } = useLanguage();

  return (
    <>
      <Helmet>
        <title>{t('history')} - {t('godMode')}</title>
        <meta name="description" content={t('predictionsDesc')} />
      </Helmet>
      <div className="p-8 space-y-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-slate-500 to-slate-600 rounded-lg flex items-center justify-center">
            <HistoryIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-white">{t('history')}</h1>
            <p className="text-slate-400">{t('predictionsDesc')}</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center min-h-[500px] flex flex-col items-center justify-center">
          <ShieldAlert className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">{t('featureDisabled')}</h2>
          <p className="text-slate-400 max-w-md">
            {t('historyDisabled')}
          </p>
        </div>
      </div>
    </>
  );
};

export default History;