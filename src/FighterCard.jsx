import React from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Zap, Shield, Target, TrendingUp, TrendingDown, Minus } from 'lucide-react';

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
  },
};

const FighterCard = ({ fighter }) => {
    const { t } = useTranslation();
    if (!fighter) return null;

    const { name, nickname, record, stats } = fighter;

    return (
        <motion.div variants={itemVariants}>
            <Card className="bg-slate-900 border-slate-800 text-white overflow-hidden h-full transition-all duration-300 hover:border-red-500/50 hover:shadow-xl hover:shadow-red-900/20">
                <CardHeader className="p-4">
                    <div className="flex items-center space-x-4">
                        <img class="h-20 w-20 rounded-full border-2 border-red-500 object-cover" alt={`Portrait of ${name}`} src="https://images.unsplash.com/photo-1696529097773-9248955da201" />
                        <div>
                            <CardTitle className="text-2xl font-bold">{name}</CardTitle>
                            <CardDescription className="text-red-400 font-semibold">"{nickname}"</CardDescription>
                            <p className="text-slate-300 font-mono">{record}</p>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-4 space-y-3 text-sm">
                    <div className="grid grid-cols-2 gap-3">
                        <div className="flex items-center space-x-2">
                            <Target className="w-4 h-4 text-cyan-400" />
                            <span>{t('stats.reach')}: {stats.reach}cm</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Zap className="w-4 h-4 text-yellow-400" />
                            <span>{t('stats.age')}: {stats.age}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Shield className="w-4 h-4 text-green-400" />
                            <span>{t('stats.stance')}: {stats.stance}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            {stats.win_streak > 0 ? <TrendingUp className="w-4 h-4 text-green-500" /> : stats.loss_streak > 0 ? <TrendingDown className="w-4 h-4 text-red-500" /> : <Minus className="w-4 h-4 text-slate-500" />}
                            <span>{t('stats.streak')}: {stats.win_streak > 0 ? `${stats.win_streak}W` : `${stats.loss_streak}L`}</span>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
};

export default FighterCard;