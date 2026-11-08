import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Zap, Shield, Target, TrendingUp, TrendingDown, Minus, Trophy, Activity } from 'lucide-react';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const initials = (n = '') => n.split(' ').map(p => p[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
const v = (x, unit = '') => (x === null || x === undefined ? '—' : `${x}${unit}`);

const FighterCard = ({ fighter }) => {
    if (!fighter) return null;
    const { name, nickname, record, stats = {}, weight_class, division_rank, elo, last_5, recent = [] } = fighter;

    return (
        <Card className="bg-slate-900 border-slate-800 text-white overflow-hidden">
            <CardHeader className="p-4">
                <div className="flex items-center space-x-4">
                    <div className="h-20 w-20 shrink-0 rounded-full border-2 border-red-500 bg-gradient-to-br from-red-900 to-black flex items-center justify-center text-2xl font-black text-red-400">
                        {initials(name)}
                    </div>
                    <div className="min-w-0">
                        <CardTitle className="text-2xl font-bold truncate">{name}</CardTitle>
                        {nickname && <CardDescription className="text-red-400 font-semibold">"{nickname}"</CardDescription>}
                        <p className="text-slate-300 font-mono">{record} <span className="text-slate-500">UFC</span></p>
                        {weight_class && <p className="text-xs text-slate-400">{weight_class}{division_rank ? ` · #${division_rank} Elo` : ''}</p>}
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-4 space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center space-x-2"><Target className="w-4 h-4 text-cyan-400" /><span>{tt("Alcance:")} {v(stats.reach, ' cm')}</span></div>
                    <div className="flex items-center space-x-2"><Zap className="w-4 h-4 text-yellow-400" /><span>{tt("Edad:")} {v(stats.age)}</span></div>
                    <div className="flex items-center space-x-2"><Shield className="w-4 h-4 text-green-400" /><span>{tt("Guardia:")} {v(stats.stance)}</span></div>
                    <div className="flex items-center space-x-2">
                        {stats.win_streak > 0 ? <TrendingUp className="w-4 h-4 text-green-500" /> : stats.loss_streak > 0 ? <TrendingDown className="w-4 h-4 text-red-500" /> : <Minus className="w-4 h-4 text-slate-500" />}
                        <span>{tt("Racha:")} {stats.win_streak > 0 ? `${stats.win_streak}${tt('V')}` : stats.loss_streak > 0 ? `${stats.loss_streak}${tt('D')}` : '—'}</span>
                    </div>
                    <div className="flex items-center space-x-2"><Trophy className="w-4 h-4 text-amber-400" /><span>Elo: {v(elo)}</span></div>
                    <div className="flex items-center space-x-2"><Activity className="w-4 h-4 text-red-400" /><span>{tt("Últimos:")} <span className="font-mono">{last_5 || '—'}</span></span></div>
                </div>
                <div className="grid grid-cols-4 gap-2 text-center text-xs pt-2 border-t border-slate-800">
                    <div><div className="text-slate-500">SLpM</div><div className="font-bold">{v(stats.slpm)}</div></div>
                    <div><div className="text-slate-500">SApM</div><div className="font-bold">{v(stats.sapm)}</div></div>
                    <div><div className="text-slate-500">TD/15</div><div className="font-bold">{v(stats.takedown_avg)}</div></div>
                    <div><div className="text-slate-500">Sub/15</div><div className="font-bold">{v(stats.sub_avg)}</div></div>
                </div>
                {recent.length > 0 && (
                    <div className="pt-2 border-t border-slate-800 space-y-1">
                        {recent.slice(0, 5).map((r, i) => (
                            <div key={i} className="flex justify-between text-xs gap-2">
                                <span className={r.result === 'W' ? 'text-green-400 font-bold' : r.result === 'L' ? 'text-red-400 font-bold' : 'text-slate-400 font-bold'}>{r.result}</span>
                                <span className="flex-1 truncate text-slate-300">{r.opponent}</span>
                                <span className="text-slate-500">{r.method} R{r.round}</span>
                                <span className="text-slate-500 font-mono">{r.date}</span>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export default FighterCard;
