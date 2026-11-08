import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getFighter, fightModel, loadSettings, americanToDecimal, noVig, infernoModel } from '@/lib/ufcModel';
import FactorPanel from '@/components/FactorPanel';
import ModelBreakdown from '@/components/ModelBreakdown';
import { Helmet } from 'react-helmet';
import { Swords, BarChart, Shield, Target } from 'lucide-react';
import { ufcFighters, ufcDivisions } from '@/mock/ufc';
import FighterCard from '@/components/FighterCard';
import StatsComparison from '@/components/StatsComparison';
import { Button } from '@/components/ui/button';
import { useGodMode } from '@/hooks/useGodMode';
import GodModeDecision from '@/components/GodModeDecision';
import Spinner from '@/components/Spinner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const UFCAnalyzer = () => {
    const [division, setDivision] = useState('Lightweight');
    const inDiv = (d) => ufcFighters.filter(f => !d || f.weight_class === d).sort((a, b) => b.elo - a.elo);
    const [fighter1, setFighter1] = useState(() => inDiv('Lightweight')[0] || ufcFighters[0]);
    const [fighter2, setFighter2] = useState(() => inDiv('Lightweight')[1] || ufcFighters[1]);
    const [oddsFmt, setOddsFmt] = useState(DEFAULT_ODDS_FMT);
    const [oddsStrA, setOddsStrA] = useState(DEFAULT_ODDS_FMT === 'us' ? '-118' : '1.85');
    const [oddsStrB, setOddsStrB] = useState('');
    const toDec = (str) => { const v = parseFloat(String(str).replace(',', '.')); if (!Number.isFinite(v)) return NaN; return oddsFmt === 'us' ? (v !== 0 ? americanToDecimal(v) : NaN) : v; };
    const odds = toDec(oddsStrA), oddsB = toDec(oddsStrB);
    const [ovA, setOvA] = useState({});
    const [ovB, setOvB] = useState({});

    const { decision, isLoading, generateDecision } = useGodMode('UFC');
    const [params] = useSearchParams();
    useEffect(() => {
        const a = getFighter(params.get('a')), b = getFighter(params.get('b'));
        if (a && b) { setDivision(a.weight_class); setFighter1(a); setFighter2(b); }
        const o = parseFloat(params.get('odds'));
        if (o > 1) { setOddsFmt('dec'); setOddsStrA(String(o)); }
    }, [params]);

    const handleAnalyze = () => {
        if (!Number.isFinite(odds) || odds <= 1) return;
        generateDecision(fighter1, fighter2, odds, {}, ovA, ovB, oddsB > 1 ? oddsB : null);
    };

    useEffect(() => { setOvA({}); }, [fighter1?.id]);
    useEffect(() => { setOvB({}); }, [fighter2?.id]);
    const liveModel = fightModel(fighter1, fighter2, loadSettings(), ovA, ovB);
    const market = odds > 1 && oddsB > 1 ? noVig(odds, oddsB) : null;
    const inferno = infernoModel(fighter1, fighter2, ovA, ovB, odds > 1 ? odds : null);
    const pct1 = (x) => (x == null ? '—' : `${(x * 100).toFixed(1)} %`);
    const fighterOptions = useMemo(() => inDiv(division).map(f => ({ value: f.id, label: `${f.name} · ${f.record} · Elo ${f.elo}` })), [division]);
    const [search, setSearch] = useState('');
    const searchResults = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (q.length < 2) return [];
        return ufcFighters.filter(f => f.name.toLowerCase().includes(q) || (f.nickname || '').toLowerCase().includes(q)).slice(0, 8);
    }, [search]);
    const pickFromSearch = (f) => {
        setDivision(f.weight_class);
        if (f.id !== fighter2.id) setFighter1(f);
        setSearch('');
    };
    const changeDivision = (d) => {
        setDivision(d);
        const list = inDiv(d);
        if (list[0]) setFighter1(list[0]);
        if (list[1]) setFighter2(list[1]);
    };

    const handleFighterSelect = (fighterNumber, fighterId) => {
        const selectedFighter = ufcFighters.find(f => f.id === fighterId);
        if (fighterNumber === 1) {
            setFighter1(selectedFighter);
        } else {
            setFighter2(selectedFighter);
        }
    };

    return (
        <>
            <Helmet>
                <title>UFC Analyzer · TRAZOPS</title>
                <meta name="description" content="Deep-dive analysis and predictions for UFC matchups." />
            </Helmet>
            <div className="p-8 space-y-8">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-800 rounded-lg flex items-center justify-center">
                        <Swords className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-bold text-white">UFC Analyzer</h1>
                        <p className="text-slate-400">{tt("Base de datos UFC completa · 1994–2026 · Elo + estadísticas de carrera")}</p>
                    </div>
                </div>

                {/* Fighter Selection */}
                <Card className="bg-slate-900/70 border-slate-800">
                    <CardHeader>
                        <CardTitle>{tt("Elegir combate")}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label className="text-slate-300">{tt('División ({0} luchadores activos)', ufcFighters.length)}</Label>
                            <select value={division} onChange={(e) => changeDivision(e.target.value)} className="w-full p-2 rounded-md bg-slate-800 border-slate-700 text-white">
                                {ufcDivisions.map(d => <option key={d} value={d}>{d} ({inDiv(d).length})</option>)}
                            </select>
                        </div>
                        <div className="space-y-2 relative">
                            <Label className="text-slate-300">{tt("Buscar luchador")}</Label>
                            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={tt("Nombre o apodo…")} className="bg-slate-800 border-slate-700" />
                            {searchResults.length > 0 && (
                                <div className="absolute z-20 w-full mt-1 rounded-md bg-slate-900 border border-slate-700 shadow-xl">
                                    {searchResults.map(f => (
                                        <button key={f.id} onClick={() => pickFromSearch(f)} className="block w-full text-left px-3 py-2 text-sm hover:bg-slate-800">
                                            <span className="text-white">{f.name}</span> <span className="text-slate-500">· {f.weight_class} · {f.record}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                      </div>
                      <div className="grid md:grid-cols-3 gap-6 items-end">
                        <div className="space-y-2">
                            <Label className="text-slate-300">{tt("Luchador 1")}</Label>
                            <select onChange={(e) => handleFighterSelect(1, e.target.value)} value={fighter1.id} className="w-full p-2 rounded-md bg-slate-800 border-slate-700 text-white">
                                {[fighter1, ...inDiv(division).filter(f => f.id !== fighter1.id)].map(f => <option key={f.id} value={f.id}>{f.name} · {f.record} · Elo {f.elo}</option>)}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-slate-300">{tt("Luchador 2")}</Label>
                            <select onChange={(e) => handleFighterSelect(2, e.target.value)} value={fighter2.id} className="w-full p-2 rounded-md bg-slate-800 border-slate-700 text-white">
                                {[fighter2, ...inDiv(division).filter(f => f.id !== fighter2.id)].filter(f => f.id !== fighter1.id).map(f => <option key={f.id} value={f.id}>{f.name} · {f.record} · Elo {f.elo}</option>)}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <Label htmlFor="odds" className="text-slate-300">{tt("Cuotas")}</Label>
                                <select value={oddsFmt} onChange={e => { setOddsFmt(e.target.value); setOddsStrA(''); setOddsStrB(''); }} className="text-xs p-1 rounded bg-slate-800 border border-slate-700 text-slate-300">
                                    <option value="dec">{tt('Decimal (1.85)')}</option><option value="us">{tt('Americana (-150 / +130)')}</option>
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <Input id="odds" value={oddsStrA} onChange={(e) => setOddsStrA(e.target.value)} placeholder={fighter1.name.split(' ').slice(-1)[0]} className="bg-slate-800 border-slate-700" />
                                <Input id="oddsB" value={oddsStrB} onChange={(e) => setOddsStrB(e.target.value)} placeholder={`${fighter2.name.split(' ').slice(-1)[0]} (${tt('opcional')})`} className="bg-slate-800 border-slate-700" />
                            </div>
                            <p className="text-[11px] text-slate-500">
                                {odds > 1 ? `${fighter1.name.split(' ').slice(-1)[0]}: ${odds.toFixed(2)}` : tt('Cuota no válida')}
                                {market ? tt(' · mercado sin margen {0} % – {1} % (margen {2} %)', (market.a * 100).toFixed(1), (market.b * 100).toFixed(1), (market.margin * 100).toFixed(1)) : tt(' · pon las dos cuotas para quitar el margen de la casa')}
                            </p>
                        </div>
                      </div>
                    </CardContent>
                </Card>

                {/* Fighter Cards */}
                <div className="grid md:grid-cols-2 gap-8">
                    <FighterCard fighter={fighter1} />
                    <FighterCard fighter={fighter2} />
                </div>

                {/* Factores del combate */}
                <div>
                    <h2 className="text-xl font-bold text-white mb-1">{tt("Factores del combate")}</h2>
                    <p className="text-sm text-slate-400 mb-3">{tt("Detectados automáticamente con su historial. Cámbialos si sabes algo que los datos no (lesión, mal corte de peso, cambio de campamento).")}</p>
                    <div className="grid md:grid-cols-2 gap-4">
                        <FactorPanel fighter={fighter1} ov={ovA} setOv={setOvA} />
                        <FactorPanel fighter={fighter2} ov={ovB} setOv={setOvB} />
                    </div>
                </div>

                <ModelBreakdown model={liveModel} a={fighter1} b={fighter2} />
                <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6">
                    <h2 className="text-xl font-bold text-white mb-1">{tt("Comparar modelos")}</h2>
                    <p className="text-sm text-slate-400 mb-4">{tt("Mismo combate y mismos factores, con los pesos calibrados contra el histórico (TRAZOPS) y con la fórmula original de pesos a mano (INFERNO).")}</p>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="text-xs text-slate-500 uppercase"><tr><th className="text-left p-2">{tt("Modelo")}</th><th className="p-2">{fighter1.name}</th><th className="p-2">{fighter2.name}</th><th className="p-2">{tt("Casa (con margen)")}</th><th className="p-2">{tt("Ventaja")}</th><th className="p-2">{tt("¿Apostar?")}</th></tr></thead>
                            <tbody>
                                {[
                                    { name: tt('TRAZOPS (calibrado)'), p: liveModel.p, bookie: market ? market.a : (odds > 1 ? 1 / odds : null), note: market ? tt('sin margen') : tt('con margen') },
                                    { name: tt('INFERNO (original)'), p: inferno.p, bookie: inferno.bookie, note: tt('con margen'), sub: tt('puntuación {0} – {1}', inferno.scoreA.toFixed(1), inferno.scoreB.toFixed(1)) },
                                ].map(r => {
                                    const edge = r.bookie != null ? (r.p - r.bookie) * 100 : null;
                                    const bet = edge != null && edge > (r.name.startsWith('INFERNO') ? 5 : (loadSettings().minEdge ?? 5));
                                    return (
                                        <tr key={r.name} className="border-t border-slate-800">
                                            <td className="p-2 text-white font-semibold">{r.name}{r.sub && <div className="text-[11px] text-slate-500 font-normal">{r.sub}</div>}</td>
                                            <td className="p-2 text-center font-mono">{pct1(r.p)}</td>
                                            <td className="p-2 text-center font-mono">{pct1(1 - r.p)}</td>
                                            <td className="p-2 text-center font-mono text-slate-400">{pct1(r.bookie)}<div className="text-[10px]">{r.bookie != null && r.note}</div></td>
                                            <td className={`p-2 text-center font-mono ${edge > 0 ? 'text-green-400' : 'text-red-400'}`}>{edge == null ? '—' : `${edge > 0 ? '+' : ''}${edge.toFixed(2)}`}</td>
                                            <td className={`p-2 text-center font-bold ${bet ? 'text-green-400' : 'text-slate-500'}`}>{edge == null ? '—' : bet ? tt('SÍ') : 'NO'}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    <p className="text-xs text-slate-500 mt-3">{tt("INFERNO no usa el Elo, la edad ni el alcance, y aplica el bonus de noqueador y el de cardio solo al luchador 1. Si cambias el orden de los luchadores, su resultado cambia.")}</p>
                </div>

                {market && (
                    <div className={`rounded-xl p-4 border text-sm ${((liveModel.p - market.a) * 100) >= (loadSettings().minEdge ?? 5) ? 'border-green-500/40 bg-green-500/10 text-green-200' : 'border-slate-700 bg-slate-900/70 text-slate-300'}`}>
                        {tt('Ventaja del modelo sobre el mercado:')} <b>{tt('{0} puntos', ((liveModel.p - market.a) * 100).toFixed(1))}</b> {tt('por')} {fighter1.name} · <b>{tt('{0} puntos', ((1 - liveModel.p - market.b) * 100).toFixed(1))}</b> {tt('por')} {fighter2.name}. {tt('Se recomienda apostar a partir de {0} puntos.', loadSettings().minEdge ?? 5)}
                    </div>
                )}

                {/* Stats Comparison */}
                <StatsComparison fighter1={fighter1} fighter2={fighter2} />

                {/* Analysis Trigger */}
                <div className="text-center">
                    <Button onClick={handleAnalyze} disabled={isLoading} size="lg" className="bg-red-600 hover:bg-red-700 text-white font-bold shadow-lg shadow-red-500/20 transform hover:scale-105 transition-transform">
                        {isLoading ? <><Spinner /> {tt('Analizando…')}</> : tt('Analizar combate')}
                    </Button>
                </div>

                {/* Decision Output */}
                {isLoading && <div className="flex justify-center"><Spinner size="lg" /></div>}
                {decision && <GodModeDecision decision={decision} />}
            </div>
        </>
    );
};

export default UFCAnalyzer;