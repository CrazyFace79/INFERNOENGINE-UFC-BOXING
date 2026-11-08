import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Swords } from 'lucide-react';
import { ufcFighters } from '@/mock/ufc';
import FighterCard from '@/components/FighterCard';
import StatsComparison from '@/components/StatsComparison';
import { Button } from '@/components/ui/button';
import { useGodMode } from '@/hooks/useGodMode';
import GodModeDecision from '@/components/GodModeDecision';
import Spinner from '@/components/Spinner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { type: 'spring', stiffness: 100 },
  },
};


const UFCAnalyzer = () => {
    const { t } = useTranslation();
    const [fighter1, setFighter1] = useState(ufcFighters[0]);
    const [fighter2, setFighter2] = useState(ufcFighters[1]);
    const [odds, setOdds] = useState(1.85);

    const { decision, isLoading, generateDecision } = useGodMode();

    const handleAnalyze = () => {
        const userSettings = { bankroll: 1000, kellyFraction: 0.1, minEv: 0.05, maxRisk: 6 };
        generateDecision(fighter1, fighter2, odds, userSettings);
    };

    const fighterOptions = useMemo(() => ufcFighters.map(f => ({ value: f.id, label: f.name })), []);

    const handleFighterSelect = (fighterNumber, fighterId) => {
        const selectedFighter = ufcFighters.find(f => f.id === fighterId);
        if (fighterNumber === 1) {
            setFighter1(selectedFighter);
        } else {
            setFighter2(selectedFighter);
        }
    };

    return (
        <>
            <Helmet>
                <title>{t('ufcAnalyzer.title')} - God Mode</title>
                <meta name="description" content="Deep-dive analysis and predictions for UFC matchups." />
            </Helmet>
            <motion.div 
                className="p-8 space-y-8"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                <motion.div variants={itemVariants} className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-800 rounded-lg flex items-center justify-center">
                        <Swords className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-bold text-white">{t('ufcAnalyzer.title')}</h1>
                        <p className="text-slate-400 italic">{t('ufcAnalyzer.subtitle')}</p>
                    </div>
                </motion.div>

                <motion.div variants={itemVariants}>
                    <Card className="bg-slate-900/70 border-slate-800">
                        <CardHeader>
                            <CardTitle>{t('ufcAnalyzer.matchupSelection')}</CardTitle>
                        </CardHeader>
                        <CardContent className="grid md:grid-cols-3 gap-6 items-end">
                            <div className="space-y-2">
                                <Label className="text-slate-300">{t('ufcAnalyzer.fighter1')}</Label>
                                <select onChange={(e) => handleFighterSelect(1, e.target.value)} value={fighter1.id} className="w-full p-2 rounded-md bg-slate-800 border-slate-700 text-white focus:ring-red-500 focus:border-red-500">
                                    {fighterOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-slate-300">{t('ufcAnalyzer.fighter2')}</Label>
                                <select onChange={(e) => handleFighterSelect(2, e.target.value)} value={fighter2.id} className="w-full p-2 rounded-md bg-slate-800 border-slate-700 text-white focus:ring-red-500 focus:border-red-500">
                                    {fighterOptions.filter(opt => opt.value !== fighter1.id).map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="odds" className="text-slate-300">{t('ufcAnalyzer.oddsFor', { name: fighter1.name })}</Label>
                                <Input id="odds" type="number" value={odds} onChange={(e) => setOdds(parseFloat(e.target.value))} className="bg-slate-800 border-slate-700" step="0.01" />
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                <motion.div variants={itemVariants} className="grid md:grid-cols-2 gap-8">
                    <FighterCard fighter={fighter1} />
                    <FighterCard fighter={fighter2} />
                </motion.div>

                <motion.div variants={itemVariants}>
                    <StatsComparison fighter1={fighter1} fighter2={fighter2} />
                </motion.div>

                <motion.div variants={itemVariants} className="text-center">
                    <Button onClick={handleAnalyze} disabled={isLoading} size="lg" className="bg-red-600 hover:bg-red-700 text-white font-bold shadow-lg shadow-red-500/20 transform hover:scale-105 transition-transform">
                        {isLoading ? <><Spinner /> {t('ufcAnalyzer.analyzing')}</> : t('ufcAnalyzer.activateGodMode')}
                    </Button>
                </motion.div>

                <AnimatePresence>
                    {isLoading && <motion.div variants={itemVariants} className="flex justify-center"><Spinner size="lg" /></motion.div>}
                    {decision && <GodModeDecision decision={decision} />}
                </AnimatePresence>
            </motion.div>
        </>
    );
};

export default UFCAnalyzer;