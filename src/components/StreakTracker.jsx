import React from 'react';
import { Flame, Snowflake } from 'lucide-react';

const StreakTracker = ({ streak }) => {
    const isWinning = streak > 0;
    const Icon = isWinning ? Flame : Snowflake;
    const colorClass = isWinning ? 'text-green-400' : 'text-red-400';
    const bgClass = isWinning ? 'bg-green-500/10' : 'bg-red-500/10';

    return (
        <div className={`rounded-xl p-6 text-center ${bgClass}`}>
            <h3 className="text-lg font-bold text-white mb-2">Current Streak</h3>
            <div className={`flex items-center justify-center gap-2 text-4xl font-bold ${colorClass}`}>
                <Icon className="w-8 h-8" />
                <span>{Math.abs(streak)}</span>
            </div>
            <p className={`text-sm font-semibold ${colorClass}`}>{isWinning ? 'Wins' : 'Losses'}</p>
        </div>
    );
};

export default StreakTracker;