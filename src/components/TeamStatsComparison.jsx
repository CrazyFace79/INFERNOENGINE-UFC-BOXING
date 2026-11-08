import React from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart } from 'lucide-react';

const StatBar = ({ label, value1, value2, unit = '' }) => {
    const total = Math.max(value1, value2, 1);
    const rawPercent1 = (value1 / total) * 100;
    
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
                    className="bg-green-600"
                ></motion.div>
                <motion.div
                    initial={{ width: '50%' }}
                    animate={{ width: `${percent2}%` }}
                    transition={{ duration: 0.8, type: 'spring' }}
                    className="bg-orange-600"
                ></motion.div>
            </div>
        </div>
    );
};

const footballStatsMap = [
    { label: 'Possession', key: 'possession', unit: '%' },
    { label: 'Pass Acc.', key: 'pass_accuracy', unit: '%' },
    { label: 'Shots on Target', key: 'shots_on_target_avg' },
    { label: 'Goals For', key: 'goals_for' },
    { label: 'Goals Against', key: 'goals_against' },
];

const nbaStatsMap = [
    { label: 'FG %', key: 'field_goal_pct', unit: '%' },
    { label: '3P %', key: 'three_point_pct', unit: '%' },
    { label: 'Rebounds', key: 'rebounds_avg' },
    { label: 'Assists', key: 'assists_avg' },
    { label: 'Points For', key: 'points_for' },
    { label: 'Points Against', key: 'points_against' },
];

const TeamStatsComparison = ({ team1, team2, sport }) => {
    const { t } = useTranslation();
    const statsMap = sport === 'football' ? footballStatsMap : nbaStatsMap;

    return (
        <Card className="bg-slate-900/70 border-slate-800">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <BarChart className={sport === 'football' ? 'text-green-500' : 'text-orange-500'} />
                    Head-to-Head Stats
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex justify-between">
                    <span className="font-bold text-green-400">{team1.name}</span>
                    <span className="font-bold text-orange-400">{team2.name}</span>
                </div>
                {statsMap.map((stat, index) => (
                    <motion.div
                        key={stat.key}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                    >
                        <StatBar 
                            label={stat.label} 
                            value1={team1.stats[stat.key]} 
                            value2={team2.stats[stat.key]} 
                            unit={stat.unit} 
                        />
                    </motion.div>
                ))}
            </CardContent>
        </Card>
    );
};

export default TeamStatsComparison;