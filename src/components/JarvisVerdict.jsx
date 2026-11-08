import React from 'react';

const SportIcon = ({ sport }) => {
    const sportIconMap = {
        ufc: '🥊', football: '⚽', nba: '🏀', boxing: '🥊', tennis: '🎾', k1: '🥋',
    };
    return <span className="text-2xl">{sportIconMap[sport.toLowerCase()] || '🏅'}</span>;
};

const JarvisVerdict = ({ opportunity }) => {
    const { event, verdict, confidence } = opportunity;
    const isBet = verdict === 'BET';

    return (
        <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
                <SportIcon sport={event.sport} />
                <div>
                    <p className="text-sm text-slate-400 capitalize">{event.sport} &bull; {new Date(event.event_date).toLocaleDateString()}</p>
                    <h3 className="font-bold text-white text-lg">{event.competitors.a.name} vs {event.competitors.b.name}</h3>
                </div>
            </div>
            <div className="flex items-center gap-4">
                 <div className="text-right">
                    <p className="text-sm font-semibold text-slate-400">Confianza</p>
                    <p className="text-2xl font-bold text-white">{confidence}%</p>
                </div>
                <div className={`w-2 h-16 rounded-full ${isBet ? 'bg-green-500' : 'bg-slate-700'}`}></div>
                <div className={`flex items-center justify-center w-24 h-16 rounded-lg ${isBet ? 'bg-green-500/20' : 'bg-slate-700/30'}`}>
                    <span className={`font-bold text-xl ${isBet ? 'text-green-400' : 'text-slate-500'}`}>{verdict}</span>
                </div>
            </div>
        </div>
    );
}

export default JarvisVerdict;