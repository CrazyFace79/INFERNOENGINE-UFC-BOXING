import React from 'react';
import { TrendingUp, Percent, DollarSign } from 'lucide-react';

const StatItem = ({ icon: Icon, label, value, colorClass = 'text-white' }) => (
    <div className="flex flex-col items-center justify-center">
        <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
            <Icon className="w-4 h-4" />
            <span>{label}</span>
        </div>
        <p className={`font-bold text-2xl ${colorClass}`}>{value}</p>
    </div>
);

const WinRateCard = ({ metrics }) => {
    const { winRate = 0, roi = 0, totalPnl = 0 } = metrics || {};
    
    const pnlColor = totalPnl >= 0 ? 'text-green-400' : 'text-red-400';
    const roiColor = roi >= 0 ? 'text-green-400' : 'text-red-400';

    return (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center divide-x-0 md:divide-x divide-slate-700">
                <StatItem icon={Percent} label="Win Rate" value={`${(winRate ?? 0).toFixed(1)}%`} colorClass="text-cyan-400" />
                <StatItem icon={DollarSign} label="Total Profit" value={`${totalPnl >= 0 ? '+' : ''}$${(totalPnl ?? 0).toFixed(2)}`} colorClass={pnlColor} />
                <StatItem icon={TrendingUp} label="ROI" value={`${(roi ?? 0).toFixed(2)}%`} colorClass={roiColor} />
            </div>
        </div>
    );
};

export default WinRateCard;