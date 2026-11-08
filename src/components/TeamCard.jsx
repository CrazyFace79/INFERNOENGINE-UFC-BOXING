import React from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Shield, BarChart, TrendingUp } from 'lucide-react';

const sportColors = {
    football: 'green',
    nba: 'orange',
};

const TeamCard = ({ team, sport }) => {
    const { t } = useTranslation();
    if (!team) return null;

    const { name, league, record, stats } = team;
    const color = sportColors[sport] || 'gray';

    return (
        <motion.div>
            <Card className={`bg-slate-900 border-slate-800 text-white overflow-hidden h-full transition-all duration-300 hover:border-${color}-500/50 hover:shadow-xl hover:shadow-${color}-900/20`}>
                <CardHeader className="p-4">
                    <div className="flex items-center space-x-4">
                        <img className={`h-20 w-20 p-2 rounded-full border-2 border-${color}-500 bg-slate-800 object-contain`} alt={`${name} logo`} src={team.logoUrl} />
                        <div>
                            <CardTitle className="text-2xl font-bold">{name}</CardTitle>
                            <CardDescription className={`text-${color}-400 font-semibold`}>{league}</CardDescription>
                            <p className="text-slate-300 font-mono">{record}</p>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-4 space-y-3 text-sm">
                    <div className="grid grid-cols-2 gap-3">
                        <div className="flex items-center space-x-2">
                            <TrendingUp className="w-4 h-4 text-cyan-400" />
                            <span>Form: {stats.form.slice(-5).join('')}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <BarChart className="w-4 h-4 text-yellow-400" />
                            <span>Goals/Points: {stats.goals_for || stats.points_for}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Shield className="w-4 h-4 text-green-400" />
                            <span>Conceded: {stats.goals_against || stats.points_against}</span>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
};

export default TeamCard;