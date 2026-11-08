import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap, Shield, Target, DollarSign } from 'lucide-react';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const StatCard = ({ icon, title, value, color }) => (
  <div className="flex items-center space-x-3 p-3 bg-slate-800/50 rounded-lg">
    <div className={`p-2 rounded-md ${color}`}>{icon}</div>
    <div>
      <p className="text-sm text-slate-400">{title}</p>
      <p className="text-lg font-bold text-white">{value}</p>
    </div>
  </div>
);

const GodModeDecision = ({ decision }) => {
  if (!decision) return null;
  const { verdict, probability, expectedValue, kellyStake, recommendedStakePercent, risk, explanation, evClassification } = decision;
  const bet = verdict === 'APOSTAR';

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <Card className="bg-slate-900 border-slate-800 shadow-lg shadow-red-900/10">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="text-2xl font-bold text-white">{tt("VEREDICTO")}</span>
            <span className={`px-4 py-1 rounded-full text-lg font-bold ${bet ? 'text-green-400 bg-green-500/10' : 'text-red-400 bg-red-500/10'}`}>{tt(verdict)}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard icon={<Target className="w-5 h-5 text-white" />} title={tt("Probabilidad")} value={`${(probability * 100).toFixed(1)} %`} color="bg-red-700" />
            <StatCard icon={<Zap className="w-5 h-5 text-white" />} title={`EV · ${tt(evClassification)}`} value={expectedValue == null ? '—' : `${(expectedValue * 100).toFixed(1)} %`} color={expectedValue > 0 ? 'bg-green-600' : 'bg-slate-600'} />
            <StatCard icon={<DollarSign className="w-5 h-5 text-white" />} title="Kelly stake" value={`${money(kellyStake)} (${(recommendedStakePercent || 0).toFixed(1)} %)`} color="bg-amber-600" />
            <StatCard icon={<Shield className="w-5 h-5 text-white" />} title={tt("Riesgo")} value={`${tt(risk.level)} (${risk.score})`} color={risk.level === 'BAJO' ? 'bg-green-700' : risk.level === 'MEDIO' ? 'bg-yellow-600' : 'bg-red-700'} />
          </div>
          {risk.factors?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {risk.factors.map(f => <span key={f} className="text-xs px-2 py-1 rounded bg-yellow-500/10 text-yellow-300 border border-yellow-500/20">{tt(f)}</span>)}
            </div>
          )}
          <div className="p-4 bg-slate-800/70 rounded-lg">
            <h4 className="font-semibold text-white mb-2">{tt("Explicación")}</h4>
            <p className="text-slate-300 text-sm">{explanation}</p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default GodModeDecision;
