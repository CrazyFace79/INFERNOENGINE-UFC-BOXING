import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { PersonStanding } from 'lucide-react';
import { useSportData } from '@/hooks/useSportData';
import { usePrediction } from '@/hooks/usePrediction';
import { useToast } from '@/components/ui/use-toast';
import { useDataQuality } from '@/hooks/useDataQuality';
import SportEventList from '@/components/SportEventList';
import PredictionResultCard from '@/components/PredictionResultCard';
import Spinner from '@/components/Spinner';
import DataQualityIndicator from '@/components/DataQualityIndicator';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const K1Analyzer = () => {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const { data: events, loading: eventsLoading } = useSportData('k1');
  const { generatePrediction, loading: isAnalyzing } = usePrediction();
  const { toast } = useToast();
  const { quality: dataQuality, loading: qualityLoading } = useDataQuality('k1', selectedEvent);

  const handleAnalyze = async (event) => {
    setSelectedEvent(event);
    setAnalysis(null);
    
    const predictionResult = await generatePrediction(event, 'k1');
    
    if (predictionResult) {
      const { prediction_details, recommendation } = predictionResult;
      setAnalysis({
          fighter1: prediction_details[event.competitor_a.name],
          fighter2: prediction_details[event.competitor_b.name],
          recommendation
      });
      toast({
        title: tt("Análisis completado"),
        description: `Generated prediction for ${event.competitor_a.name} vs ${event.competitor_b.name}`
      });
    }
  };

  return (
    <>
      <Helmet>
        <title>{tt("K-1 · TRAZOPS")}</title>
        <meta name="description" content="Analyze upcoming K1 Kickboxing matches with AI-powered predictions." />
      </Helmet>
      
      <div className="p-8 space-y-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-lg flex items-center justify-center">
            <PersonStanding className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-white">K-1 Kickboxing</h1>
            <p className="text-slate-400">{tt("Combates de K-1 (datos de ejemplo)")}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-2xl font-bold text-white mb-4">{tt("Combates")}</h2>
            {eventsLoading ? <Spinner /> : <SportEventList events={events} onAnalyze={handleAnalyze} sport="k1" />}
          </div>

          <div>
            <h2 className="text-2xl font-bold text-white mb-4">{tt("Resultado del análisis")}</h2>
            {!selectedEvent && !isAnalyzing && (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center min-h-[400px] flex flex-col justify-center">
                <PersonStanding className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400">{tt("Elige un combate para analizarlo")}</p>
              </div>
            )}

            {selectedEvent && (qualityLoading ? <Spinner /> : <DataQualityIndicator score={dataQuality.score} missingItemsCount={dataQuality.missingItems.length} />)}

            {isAnalyzing && !analysis && (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
                <Spinner size="lg" />
                <p className="text-slate-400 mt-4">{tt("Calculando predicción…")}</p>
              </div>
            )}
            
            {analysis && (
              <div className="space-y-6">
                <PredictionResultCard prediction={analysis.fighter1} />
                <PredictionResultCard prediction={analysis.fighter2} />

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-gradient-to-br from-green-900/20 to-green-800/20 border border-green-500/30 rounded-xl p-6"
                >
                  <h3 className="text-lg font-bold text-white mb-4">{tt("Recomendación")}</h3>
                  <PredictionResultCard prediction={analysis.recommendation} />
                </motion.div>
                 <p className="text-xs text-slate-500 text-center">{tt("Sin estadísticas de estos luchadores, la probabilidad sale de las cuotas sin el margen de la casa: no puede encontrar ventaja real.")}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default K1Analyzer;