import React from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap, Shield, Target, DollarSign } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

const StatCard = ({ icon, title, value, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay }}
    className="flex items-center space-x-3 p-3 bg-slate-800/50 rounded-lg"
  >
    <div className={`p-2 rounded-md ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-slate-400">{title}</p>
      <p className="text-lg font-bold text-white">{value}</p>
    </div>
  </motion.div>
);

const GodModeDecision = ({ decision }) => {
  const { t } = useTranslation();

  if (!decision) return null;

  const { verdict, probability, expectedValue, kellyStake, risk, explanation } = decision;

  const verdictColor = verdict === 'BET' ? 'text-green-400' : 'text-red-400';
  const verdictBg = verdict === 'BET' ? 'bg-green-500/10' : 'bg-red-500/10';

  const riskProgressColor = risk.level === 'LOW' ? '[&>div]:bg-green-500' : risk.level === 'MEDIUM' ? '[&>div]:bg-yellow-500' : '[&>div]:bg-red-500';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, type: 'spring' }}
    >
      <Card className="bg-slate-900 border-red-500/30 shadow-lg shadow-red-900/20 overflow-hidden">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="text-2xl font-bold text-white">{t('godModeDecision.title')}</span>
            <motion.span 
              initial={{scale: 0.8, opacity: 0}} animate={{scale: 1, opacity: 1}} transition={{delay: 0.2, type: 'spring'}}
              className={`px-4 py-1 rounded-full text-lg font-bold ${verdictColor} ${verdictBg}`}>
              {verdict === 'BET' ? t('godModeDecision.bet') : t('godModeDecision.noBet')}
            </motion.span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              icon={<Target className="w-5 h-5 text-white" />}
              title={t('godModeDecision.probability')}
              value={`${(probability * 100).toFixed(1)}%`}
              color="bg-blue-500"
              delay={0.2}
            />
            <StatCard
              icon={<Zap className="w-5 h-5 text-white" />}
              title={t('godModeDecision.expectedValue')}
              value={`${(expectedValue * 100).toFixed(1)}%`}
              color={expectedValue > 0 ? "bg-green-500" : "bg-yellow-500"}
              delay={0.3}
            />
            <StatCard
              icon={<DollarSign className="w-5 h-5 text-white" />}
              title={t('godModeDecision.kellyStake')}
              value={`$${kellyStake.toFixed(2)}`}
              color="bg-purple-500"
              delay={0.4}
            />
            <StatCard
              icon={<Shield className="w-5 h-5 text-white" />}
              title={t('godModeDecision.riskScore')}
              value={risk.level}
              color={risk.level === 'LOW' ? 'bg-green-600' : risk.level === 'MEDIUM' ? 'bg-yellow-600' : 'bg-red-600'}
              delay={0.5}
            />
          </div>
          <div>
            <p className="text-sm text-slate-400 mb-1">{t('godModeDecision.riskLevel')}</p>
            <Progress value={risk.score * 10} className={`w-full ${riskProgressColor}`} />
          </div>
          <motion.div 
            initial={{opacity: 0}} animate={{opacity: 1}} transition={{delay: 0.6}}
            className="p-4 bg-slate-800/70 rounded-lg"
          >
            <h4 className="font-semibold text-white mb-2">{t('godModeDecision.finalExplanation')}</h4>
            <p className="text-slate-300 text-sm italic">"{explanation}"</p>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default GodModeDecision;