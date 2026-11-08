import React from 'react';
import { Link } from 'react-router-dom';
import { Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/useLanguage';

const UpgradePrompt = ({ featureName }) => {
  const { t } = useLanguage();
  return (
    <div className="bg-slate-900 border border-yellow-500/30 rounded-xl p-12 text-center min-h-[500px] flex flex-col items-center justify-center">
      <Zap className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
      <h2 className="text-2xl font-bold text-white mb-2">{featureName || t('premiumFeature')}</h2>
      <p className="text-slate-400 max-w-md mb-6">
        {t('premiumFeatureDesc')}
      </p>
      <Link to="/premium">
        <Button className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white">
          {t('upgradeToPro')}
        </Button>
      </Link>
    </div>
  );
};

export default UpgradePrompt;