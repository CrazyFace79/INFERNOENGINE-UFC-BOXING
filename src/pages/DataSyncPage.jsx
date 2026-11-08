import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { RefreshCw, Database, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { dataSyncService } from '@/services/dataSyncService';
import { containerVariants, itemVariants } from '@/styles/animations';
import Spinner from '@/components/Spinner';

const DataSyncPage = () => {
    const { t } = useTranslation();
    const { toast } = useToast();
    const [syncLogs, setSyncLogs] = useState([]);
    const [isSyncing, setIsSyncing] = useState({ ufc: false, football: false, nba: false });

    const handleSync = async (sport) => {
        setIsSyncing(prev => ({ ...prev, [sport]: true }));
        const logEntry = {
            id: Date.now(),
            sport,
            timestamp: new Date(),
            status: 'pending',
            message: `Starting ${sport.toUpperCase()} data sync...`
        };
        setSyncLogs(prev => [logEntry, ...prev]);

        try {
            let result;
            if (sport === 'ufc') result = await dataSyncService.syncUFCData();
            else if (sport === 'football') result = await dataSyncService.syncFootballData();
            else if (sport === 'nba') result = await dataSyncService.syncNBAData();

            setSyncLogs(prev => prev.map(log => log.id === logEntry.id ? { ...log, ...result, status: 'success' } : log));
            toast({ title: `${sport.toUpperCase()} Sync Successful`, description: result.message });
        } catch (error) {
            setSyncLogs(prev => prev.map(log => log.id === logEntry.id ? { ...log, status: 'error', message: error.message } : log));
            toast({ variant: 'destructive', title: `${sport.toUpperCase()} Sync Failed`, description: error.message });
        } finally {
            setIsSyncing(prev => ({ ...prev, [sport]: false }));
        }
    };

    return (
        <>
            <Helmet>
                <title>Data Sync - God Mode</title>
            </Helmet>
            <motion.div
                className="p-8 space-y-8"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                <motion.div variants={itemVariants} className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center">
                        <RefreshCw className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-bold text-white">Data Synchronization</h1>
                        <p className="text-slate-400 italic">Let's get this data, bread, whatever.</p>
                    </div>
                </motion.div>

                <motion.div variants={itemVariants} className="grid md:grid-cols-3 gap-6">
                    <Card className="bg-slate-900/70 border-slate-800">
                        <CardHeader><CardTitle>UFC Data</CardTitle></CardHeader>
                        <CardContent>
                            <Button onClick={() => handleSync('ufc')} disabled={isSyncing.ufc} className="w-full bg-red-600 hover:bg-red-700">
                                {isSyncing.ufc ? <><Spinner size="sm" /> Syncing...</> : 'Sync UFC'}
                            </Button>
                        </CardContent>
                    </Card>
                    <Card className="bg-slate-900/70 border-slate-800">
                        <CardHeader><CardTitle>Football Data</CardTitle></CardHeader>
                        <CardContent>
                            <Button onClick={() => handleSync('football')} disabled={isSyncing.football} className="w-full bg-green-600 hover:bg-green-700">
                                {isSyncing.football ? <><Spinner size="sm" /> Syncing...</> : 'Sync Football'}
                            </Button>
                        </CardContent>
                    </Card>
                    <Card className="bg-slate-900/70 border-slate-800">
                        <CardHeader><CardTitle>NBA Data</CardTitle></CardHeader>
                        <CardContent>
                            <Button onClick={() => handleSync('nba')} disabled={isSyncing.nba} className="w-full bg-orange-600 hover:bg-orange-700">
                                {isSyncing.nba ? <><Spinner size="sm" /> Syncing...</> : 'Sync NBA'}
                            </Button>
                        </CardContent>
                    </Card>
                </motion.div>

                <motion.div variants={itemVariants}>
                    <Card className="bg-slate-900/70 border-slate-800">
                        <CardHeader><CardTitle>Sync Logs</CardTitle></CardHeader>
                        <CardContent className="max-h-96 overflow-y-auto space-y-3">
                            {syncLogs.length > 0 ? syncLogs.map(log => (
                                <div key={log.id} className="p-3 bg-slate-800/50 rounded-md flex items-center gap-3 text-sm">
                                    {log.status === 'success' && <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />}
                                    {log.status === 'error' && <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />}
                                    {log.status === 'pending' && <Spinner size="sm" className="flex-shrink-0" />}
                                    <div className="flex-grow">
                                        <p className="text-white font-medium">{log.message}</p>
                                        <p className="text-slate-400 text-xs">{log.timestamp.toLocaleString()}</p>
                                    </div>
                                </div>
                            )) : (
                                <p className="text-center text-slate-500 py-8">No sync operations performed yet. Get to it.</p>
                            )}
                        </CardContent>
                    </Card>
                </motion.div>
            </motion.div>
        </>
    );
};

export default DataSyncPage;