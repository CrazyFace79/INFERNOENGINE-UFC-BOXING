import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Settings as SettingsIcon, Save } from 'lucide-react';
import { useUserSettings } from '@/hooks/useUserSettings';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import Spinner from '@/components/Spinner';
import { useLanguage } from '@/hooks/useLanguage';

const Settings = () => {
  const { settings, updateSettings, loading: settingsLoading } = useUserSettings();
  const [localSettings, setLocalSettings] = useState(settings);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();
  const { t } = useLanguage();

  useEffect(() => {
    if (settings) {
      setLocalSettings(settings);
    }
  }, [settings]);

  const handleSave = async () => {
    setIsSaving(true);
    const success = await updateSettings(localSettings);
    setIsSaving(false);
    
    if (success) {
      toast({
        title: t('settingsSaved'),
        description: t('settingsSavedDesc'),
      });
    } else {
      toast({
        title: t('saveFailed'),
        description: t('saveFailedDesc'),
        variant: "destructive",
      });
    }
  };

  if (settingsLoading || !localSettings) {
    return <div className="flex justify-center items-center h-full"><Spinner size="lg" /></div>
  }
  
  return (
    <>
      <Helmet>
        <title>{t('settings')} - God Mode Analyzer</title>
        <meta name="description" content={t('settingsDesc')} />
      </Helmet>
      <div className="p-8 space-y-8 max-w-4xl mx-auto">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-gray-500 to-gray-600 rounded-lg flex items-center justify-center">
            <SettingsIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-white">{t('settings')}</h1>
            <p className="text-slate-400">{t('settingsDesc')}</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <Label htmlFor="bankroll" className="text-slate-300">{t('bankroll')}</Label>
                    <input
                      id="bankroll"
                      type="number"
                      value={localSettings.bankroll}
                      onChange={(e) => setLocalSettings({ ...localSettings, bankroll: parseFloat(e.target.value) || 0 })}
                      className="w-full mt-2 bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <p className="text-xs text-slate-500 mt-1">{t('bankrollDesc')}</p>
                </div>
                
                 <div>
                    <Label htmlFor="kelly" className="text-slate-300">{t('kellyFraction', { fraction: (localSettings.kelly_fraction * 100).toFixed(0) })}</Label>
                    <Slider
                      id="kelly"
                      min={0}
                      max={1}
                      step={0.05}
                      value={[localSettings.kelly_fraction]}
                      onValueChange={([val]) => setLocalSettings({ ...localSettings, kelly_fraction: val })}
                      className="mt-2"
                    />
                    <p className="text-xs text-slate-500 mt-1">{t('kellyFractionDesc')}</p>
                </div>
            </div>
             <div className="text-xs text-yellow-400 bg-yellow-500/10 p-3 rounded-lg">
                {t('settingsSessionNote')}
            </div>
        </div>

        <div className="flex justify-end">
            <Button onClick={handleSave} disabled={isSaving}>
                {isSaving ? <><Spinner size="sm" /> {t('saving')}</> : <><Save className="w-4 h-4 mr-2" /> {t('saveSettings')}</>}
            </Button>
        </div>
      </div>
    </>
  );
};

export default Settings;