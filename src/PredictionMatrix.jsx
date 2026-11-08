import React from 'react';
import { Helmet } from 'react-helmet';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ufcFighters } from '@/mock/ufc';
import { BrainCircuit } from 'lucide-react';
import EVIndicator from '@/components/EVIndicator';
import RiskMeter from '@/components/RiskMeter';

// Mock data for demonstration
const upcomingMatchups = [
    { id: 1, fighterA: ufcFighters[0], fighterB: ufcFighters[1], prediction: { prob: 0.62, ev: 0.15, risk: 'LOW', kelly: 3.5 } },
    { id: 2, fighterA: ufcFighters[2], fighterB: ufcFighters[3], prediction: { prob: 0.45, ev: -0.05, risk: 'MEDIUM', kelly: 0 } },
    { id: 3, fighterA: ufcFighters[4], fighterB: ufcFighters[5], prediction: { prob: 0.71, ev: 0.25, risk: 'LOW', kelly: 6.2 } },
    { id: 4, fighterA: ufcFighters[6], fighterB: ufcFighters[7], prediction: { prob: 0.55, ev: 0.08, risk: 'HIGH', kelly: 1.5 } },
];

const PredictionMatrix = () => {
    const { t } = useTranslation();
    return (
        <>
            <Helmet>
                <title>{t('predictionMatrix.title')} - God Mode</title>
                <meta name="description" content="Grid view of all upcoming events with predictions, EV, and risk." />
            </Helmet>
            <motion.div 
                className="p-8 space-y-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-800 rounded-lg flex items-center justify-center">
                        <BrainCircuit className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-bold text-white">{t('predictionMatrix.title')}</h1>
                        <p className="text-slate-400 italic">{t('predictionMatrix.subtitle')}</p>
                    </div>
                </div>

                <Card className="bg-slate-900/70 border-slate-800">
                    <CardHeader>
                        <CardTitle>{t('predictionMatrix.upcomingFights')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow className="border-slate-800 hover:bg-transparent">
                                    <TableHead className="text-white">{t('predictionMatrix.matchup')}</TableHead>
                                    <TableHead className="text-white text-center">{t('predictionMatrix.winProbability')}</TableHead>
                                    <TableHead className="text-white text-center">{t('predictionMatrix.expectedValue')}</TableHead>
                                    <TableHead className="text-white text-center">{t('predictionMatrix.risk')}</TableHead>
                                    <TableHead className="text-white text-right">{t('predictionMatrix.kellyStake')}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {upcomingMatchups.map((match, index) => (
                                    <motion.tr
                                        key={match.id}
                                        className="border-slate-800 hover:bg-slate-800/50"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.3, delay: index * 0.05 }}
                                    >
                                        <TableCell className="font-medium">{match.fighterA.name} vs {match.fighterB.name}</TableCell>
                                        <TableCell className="text-center">
                                            <span className="font-bold text-blue-400">{(match.prediction.prob * 100).toFixed(1)}%</span> {t('predictionMatrix.for', { name: match.fighterA.name })}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <EVIndicator ev={match.prediction.ev} />
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <RiskMeter risk={match.prediction.risk} />
                                        </TableCell>
                                        <TableCell className="text-right font-mono text-purple-400">{match.prediction.kelly.toFixed(2)}%</TableCell>
                                    </motion.tr>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </motion.div>
        </>
    );
};

export default PredictionMatrix;