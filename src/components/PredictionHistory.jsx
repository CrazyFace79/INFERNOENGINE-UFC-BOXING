import React from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

const mockHistory = [
    { id: 1, date: '2023-11-18', sport: 'UFC', matchup: 'Pereira vs Prochazka', prediction: 'Pereira by KO', odds: 2.50, result: 'Win', pnl: '+1.5 units' },
    { id: 2, date: '2023-11-12', sport: 'Football', matchup: 'Man City vs Chelsea', prediction: 'Over 3.5 Goals', odds: 2.20, result: 'Win', pnl: '+1.2 units' },
    { id: 3, date: '2023-11-10', sport: 'NBA', matchup: 'Lakers vs Suns', prediction: 'Lakers -4.5', odds: 1.91, result: 'Loss', pnl: '-1 unit' },
    { id: 4, date: '2023-11-05', sport: 'UFC', matchup: 'Jones vs Miocic', prediction: 'Jones by Sub', odds: 4.00, result: 'Cancelled', pnl: '0 units' },
];

const PredictionHistory = () => {
    const { t } = useTranslation();

    return (
        <Card className="mt-6 bg-slate-900/70 border-slate-800">
            <CardHeader>
                <CardTitle>Prediction History</CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow className="border-slate-800 hover:bg-transparent">
                            <TableHead className="text-white">Date</TableHead>
                            <TableHead className="text-white">Matchup</TableHead>
                            <TableHead className="text-white">Prediction</TableHead>
                            <TableHead className="text-white text-center">Result</TableHead>
                            <TableHead className="text-white text-right">P/L</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {mockHistory.map(item => (
                            <TableRow key={item.id} className="border-slate-800">
                                <TableCell>{item.date}</TableCell>
                                <TableCell>{item.matchup}</TableCell>
                                <TableCell>{item.prediction}</TableCell>
                                <TableCell className="text-center">
                                    <Badge variant={item.result === 'Win' ? 'success' : item.result === 'Loss' ? 'destructive' : 'secondary'}>
                                        {item.result}
                                    </Badge>
                                </TableCell>
                                <TableCell className={`text-right font-mono ${item.result === 'Win' ? 'text-green-400' : item.result === 'Loss' ? 'text-red-400' : 'text-slate-400'}`}>
                                    {item.pnl}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
};

export default PredictionHistory;