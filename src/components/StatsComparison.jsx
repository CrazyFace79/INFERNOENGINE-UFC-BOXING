import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Target, Shield, Zap } from 'lucide-react';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const StatBar = ({ label, value1, value2, unit = '' }) => {
    const total = Math.max(value1, value2, 1); // Avoid division by zero
    const percent1 = (value1 / total) * 100;
    const percent2 = (value2 / total) * 100;

    const isValue1Greater = value1 > value2;

    return (
        <div className="space-y-2">
            <div className="flex justify-between items-center text-sm font-medium">
                <span className={isValue1Greater ? 'text-white' : 'text-slate-400'}>{value1}{unit}</span>
                <span className="text-slate-300 uppercase">{label}</span>
                <span className={!isValue1Greater ? 'text-white' : 'text-slate-400'}>{value2}{unit}</span>
            </div>
            <div className="flex w-full h-3 bg-slate-700 rounded-full overflow-hidden">
                <div style={{ width: `${percent1}%` }} className="bg-red-600 transition-all duration-500"></div>
                <div style={{ width: `${percent2}%` }} className="bg-blue-600 transition-all duration-500"></div>
            </div>
        </div>
    );
};

const StatsComparison = ({ fighter1, fighter2 }) => {
    return (
        <Card className="bg-slate-900/70 border-slate-800">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <BarChart className="text-red-500" />
                    {tt("Cara a cara")}
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex justify-between">
                    <span className="font-bold text-red-400">{fighter1.name}</span>
                    <span className="font-bold text-blue-400">{fighter2.name}</span>
                </div>
                <StatBar label={tt("Precisión golpeo")} value1={fighter1.stats.striking_accuracy} value2={fighter2.stats.striking_accuracy} unit="%" />
                <StatBar label={tt("Precisión derribo")} value1={fighter1.stats.takedown_accuracy} value2={fighter2.stats.takedown_accuracy} unit="%" />
                <StatBar label={tt("Defensa golpeo")} value1={fighter1.stats.striking_defense} value2={fighter2.stats.striking_defense} unit="%" />
                <StatBar label={tt("Defensa derribo")} value1={fighter1.stats.takedown_defense} value2={fighter2.stats.takedown_defense} unit="%" />
                <StatBar label={tt("% victorias por KO")} value1={fighter1.stats.ko_rate} value2={fighter2.stats.ko_rate} unit="%" />
                <StatBar label={tt("% victorias por sumisión")} value1={fighter1.stats.sub_rate} value2={fighter2.stats.sub_rate} unit="%" />
            </CardContent>
        </Card>
    );
};

export default StatsComparison;