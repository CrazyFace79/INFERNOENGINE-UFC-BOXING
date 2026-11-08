import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Bot, Zap, ShieldAlert, CheckCircle } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { Button } from '@/components/ui/button';
import { deadpoolAssistant } from '@/assistant/DeadpoolAssistant';
import { VALUE_OPPORTUNITY_THRESHOLD } from '@/config/constants';
import Spinner from '@/components/Spinner';
import ValueOpportunity from '@/components/ValueOpportunity';
import { useToast } from '@/components/ui/use-toast';

const AssistantCenter = () => {
  const { t } = useLanguage();
  const [isScanning, setIsScanning] = useState(false);
  const [scanResults, setScanResults] = useState(null);
  const { toast } = useToast();

  const handleRunScan = () => {
    setIsScanning(true);
    setScanResults(null);

    setTimeout(() => {
      try {
        const events = deadpoolAssistant.scanAllSports();
        deadpoolAssistant.queryAPIs(); // Simulates fetching richer data
        deadpoolAssistant.checkInjuries();
        
        const allVerdicts = Object.entries(events).flatMap(([sport, sportEvents]) => 
            sportEvents.map(event => deadpoolAssistant.generateVerdict(sport, event, {}))
        );
        
        const opportunities = deadpoolAssistant.detectValueOpportunities(VALUE_OPPORTUNITY_THRESHOLD);

        setScanResults({
            totalEvents: Object.values(events).flat().length,
            opportunities,
            injuredCompetitors: deadpoolAssistant.getInjuredCompetitors()
        });

        toast({
          title: "Scan Complete",
          description: `Found ${opportunities.length} value opportunities across ${Object.values(events).flat().length} events.`
        });
      } catch (error) {
        console.error("Error during JARVIS scan:", error);
        toast({
          title: "Scan Failed",
          description: "An unexpected error occurred during the scan.",
          variant: "destructive"
        });
      } finally {
        setIsScanning(false);
      }
    }, 1500); // Simulate network and processing time
  };

  return (
    <>
      <Helmet>
        <title>{t('assistantCenter')} - {t('godMode')}</title>
        <meta name="description" content={t('assistantCenterDesc')} />
      </Helmet>
      <div className="p-8 space-y-8 max-w-6xl mx-auto">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-lg flex items-center justify-center">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-white">{t('assistantCenter')} (JARVIS MODE)</h1>
            <p className="text-slate-400">{t('assistantCenterDesc')}</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center">
            <h2 className="text-2xl font-bold text-white mb-3">Full Market Scan</h2>
            <p className="text-slate-400 max-w-2xl mx-auto mb-6">
                Activate the assistant to scan all upcoming events across every supported sport. JARVIS will detect injury news, analyze market odds, and identify all +EV betting opportunities for you.
            </p>
            <Button size="lg" onClick={handleRunScan} disabled={isScanning}>
                {isScanning ? (
                    <><Spinner size="sm" />&nbsp; Scanning Markets...</>
                ) : (
                    <><Zap className="w-5 h-5 mr-2" /> Activate Full Scan</>
                )}
            </Button>
        </div>

        {isScanning && (
          <div className="text-center p-8">
            <Spinner size="lg" />
            <p className="text-slate-400 mt-4">JARVIS is analyzing the markets... Please wait.</p>
          </div>
        )}

        {scanResults && (
            <div className="space-y-8">
                <div>
                    <h3 className="text-2xl font-bold text-white mb-4">Scan Summary</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                       <div className="bg-slate-800/50 p-4 rounded-lg flex items-center gap-4">
                           <CheckCircle className="w-8 h-8 text-green-400" />
                           <div>
                               <p className="text-slate-400 text-sm">Events Scanned</p>
                               <p className="text-white font-bold text-2xl">{scanResults.totalEvents}</p>
                           </div>
                       </div>
                       <div className="bg-slate-800/50 p-4 rounded-lg flex items-center gap-4">
                           <Zap className="w-8 h-8 text-yellow-400" />
                           <div>
                               <p className="text-slate-400 text-sm">Value Opportunities</p>
                               <p className="text-white font-bold text-2xl">{scanResults.opportunities.length}</p>
                           </div>
                       </div>
                       <div className="bg-slate-800/50 p-4 rounded-lg flex items-center gap-4">
                           <ShieldAlert className="w-8 h-8 text-orange-400" />
                           <div>
                               <p className="text-slate-400 text-sm">Injury Alerts</p>
                               <p className="text-white font-bold text-2xl">{scanResults.injuredCompetitors.length}</p>
                           </div>
                       </div>
                    </div>
                </div>

                <div>
                    <h3 className="text-2xl font-bold text-white mb-4">Top Value Opportunities</h3>
                    {scanResults.opportunities.length > 0 ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {scanResults.opportunities.map((opp, index) => (
                                <ValueOpportunity key={index} opportunity={opp} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center p-8 bg-slate-900 rounded-lg border border-slate-800">
                            <p className="text-slate-400">No significant value opportunities found with the current criteria.</p>
                        </div>
                    )}
                </div>
            </div>
        )}

      </div>
    </>
  );
};

export default AssistantCenter;