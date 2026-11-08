import React from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart } from 'lucide-react';

const StatBar = ({ label, value1, value2, unit = '' }) => {
    const total = Math.max(value1, value2, 1);
    const rawPercent1 = (value1 / total) * 100;
    
    // Ensure a minimum visual representation if one value is 0
    const minPercent = 5;
    let percent1, percent2;

    if (value1 === 0 && value2 === 0) {
        percent1 = 50;
        percent2 = 50;
    } else if (rawPercent1 < minPercent) {
        percent1 = minPercent;
        percent2 = 100 - minPercent;
    } else if (rawPercent1 > (100 - minPercent)) {
        percent1 = 100 - minPercent;
        percent2 = minPercent;
    } else {
        percent1 = rawPercent1;
        percent2 = 100 - rawPercent1;
    }


    const isValue1Greater = value1 > value2;

    return (
        <div className="space-y-2">
            <div className="flex justify-between items-center text-sm font-medium">
                <span className={isValue1Greater ? 'text-white font-bold' : 'text-slate-400'}>{value1}{unit}</span>
                <span className="text-slate-300 uppercase">{label}</span>
                <span className={!isValue1Greater ? 'text-white font-bold' : 'text-slate-400'}>{value2}{unit}</span>
            </div>
            <div className="flex w-full h-3 bg-slate-700 rounded-full overflow-hidden">
                <motion.div
                    initial={{ width: '50%' }}
                    animate={{ width: `${percent1}%` }}
                    transition={{ duration: 0.8, type: 'spring' }}
                    className="bg-red-600"
                ></motion.div>
                <motion.div
                    initial={{ width: '50%' }}
                    animate={{ width: `${percent2}%` }}
                    transition={{ duration: 0.8, type: 'spring' }}
                    className="bg-blue-600"
                ></motion.div>
            </div>
        </div>
    );
};

const StatsComparison = ({ fighter1, fighter2 }) => {
    const { t } = useTranslation();
    const stats = [
        { label: t('stats.strikingAcc'), key: 'striking_accuracy', unit: '%' },
        { label: t('stats.takedownAcc'), key: 'takedown_accuracy', unit: '%' },
        { label: t('stats.strikingDef'), key: 'striking_defense', unit: '%' },
        { label: t('stats.takedownDef'), key: 'takedown_defense', unit: '%' },
        { label: t('stats.koRate'), key: 'ko_rate', unit: '%' },
        { label: t('stats.subRate'), key: 'sub_rate', unit: '%' },
    ];

    return (
        <Card className="bg-slate-900/70 border-slate-800">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <BarChart className="text-red-500" />
                    {t('ufcAnalyzer.taleOfTheTape')}
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex justify-between">
                    <span className="font-bold text-red-400">{fighter1.name}</span>
                    <span className="font-bold text-blue-400">{fighter2.name}</span>
                </div>
                {stats.map((stat, index) => (
                    <motion.div
                        key={stat.key}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                    >
                        <StatBar 
                            label={stat.label} 
                            value1={fighter1.stats[stat.key]} 
                            value2={fighter2.stats[stat.key]} 
                            unit={stat.unit} 
                        />
                    </motion.div>
                ))}
            </CardContent>
        </Card>
    );
};

export default StatsComparison;