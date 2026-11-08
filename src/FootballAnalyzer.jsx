import React from 'react';
import { Helmet } from 'react-helmet';
import { useTranslation } from 'react-i18next';
import { ShoppingBag as SoccerBall } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { motion } from 'framer-motion';

const FootballAnalyzer = () => {
    const { t } = useTranslation();
    const { toast } = useToast();

    const handleAnalyze = () => {
        toast({
            title: "🚧 Feature In Progress",
            description: "This feature isn't implemented yet—but don't worry! You can request it in your next prompt! 🚀",
        });
    };

    return (
        <>
            <Helmet>
                <title>{t('nav.football')} Analyzer - God Mode</title>
                <meta name="description" content="In-depth analysis for football matches." />
            </Helmet>
            <motion.div 
                className="p-8 space-y-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-800 rounded-lg flex items-center justify-center">
                        <SoccerBall className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-bold text-white">{t('nav.football')} Analyzer</h1>
                        <p className="text-slate-400">The beautiful game, analyzed by a beautiful AI.</p>
                    </div>
                </div>

                <Card className="bg-slate-900/70 border-slate-800 text-center">
                    <CardHeader>
                        <CardTitle>{t('general.comingSoonTitle')}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-slate-400">
                           {t('general.comingSoonFootball')}
                        </p>
                        <Button onClick={handleAnalyze} className="bg-green-600 hover:bg-green-700">
                           {t('general.notifyMe')}
                        </Button>
                    </CardContent>
                </Card>
            </motion.div>
        </>
    );
};

export default FootballAnalyzer;