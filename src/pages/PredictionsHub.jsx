import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { History, Trash2, Download, Check, X, RotateCcw, Ban } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine } from 'recharts';
import { loadHistory, clearHistory, updateHistory, trackRecord, betProfit } from '@/lib/ufcModel';
import DisciplineBanner from '@/components/DisciplineBanner';
import { tt, money, LOCALE, fmtOdds } from '@/i18n/tt';

const signed = (x) => `${x >= 0 ? '+' : '−'}${money(Math.abs(x))}`;
const pctS = (x, d = 1) => (x == null ? '—' : `${x >= 0 && x !== 0 ? '+' : ''}${(x * 100).toFixed(d)} %`);

const Stat = ({ label, value, sub, tone = 'text-white' }) => (
  <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
    <div className="text-xs text-slate-400">{label}</div>
    <div className={`text-2xl font-black mt-1 ${tone}`}>{value}</div>
    {sub && <div className="text-[11px] text-slate-500 mt-0.5">{sub}</div>}
  </div>
);

const FILTERS = [['bets', 'Apuestas recomendadas'], ['pending', 'Pendientes'], ['settled', 'Liquidadas'], ['all', 'Todo']];

const PredictionsHub = () => {
  const [rows, setRows] = useState(loadHistory());
  const [filter, setFilter] = useState('bets');
  const tr = useMemo(() => trackRecord(rows), [rows]);
  const set = (id, patch) => setRows(updateHistory(id, patch));
  const clear = () => { if (window.confirm(tt('¿Borrar todo el historial? No se puede deshacer.'))) { clearHistory(); setRows([]); } };
  const exportCsv = () => {
    const head = 'fecha;deporte;seleccion;rival;cuota;probabilidad;ev;veredicto;stake;apostada;resultado;beneficio\n';
    const body = rows.map(r => [r.at, r.sport, r.a, r.b, r.odds, (r.probability * 100).toFixed(1), r.ev == null ? '' : (r.ev * 100).toFixed(1), r.verdict, (r.stake || 0).toFixed(2), r.placed ? 'si' : 'no', r.result || '', betProfit(r).toFixed(2)].join(';')).join('\n');
    const blob = new Blob(['﻿' + head + body], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const el = document.createElement('a'); el.href = url; el.download = 'trazops_historial.csv'; el.click(); URL.revokeObjectURL(url);
  };
  const shown = rows.filter(r => filter === 'all' ? true : filter === 'bets' ? r.stake > 0 : filter === 'pending' ? r.stake > 0 && !r.result : !!r.result);
  const btn = (on, cls) => `p-1.5 rounded ${on ? cls : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`;

  return (
    <>
      <Helmet><title>{tt("Historial y resultados · TRAZOPS")}</title></Helmet>
      <div className="p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-900 rounded-lg flex items-center justify-center"><History className="w-6 h-6 text-white" /></div>
            <div>
              <h1 className="text-4xl font-bold text-white">{tt("Historial y resultados")}</h1>
              <p className="text-slate-400">{tt("Marca las apuestas que haces y su resultado: así ves tu rendimiento real y se controlan tus límites diarios.")}</p>
            </div>
          </div>
          {rows.length > 0 && (
            <div className="flex gap-2">
              <button onClick={exportCsv} className="flex items-center gap-2 px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm"><Download className="w-4 h-4" />{tt("Exportar CSV")}</button>
              <button onClick={clear} className="flex items-center gap-2 px-4 py-2 rounded bg-red-900/50 hover:bg-red-800 text-red-200 text-sm"><Trash2 className="w-4 h-4" />{tt("Borrar")}</button>
            </div>
          )}
        </div>

        <DisciplineBanner tick={rows.length + tr.settled} />

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
          <Stat label={tt('Beneficio')} value={signed(tr.profit)} tone={tr.profit >= 0 ? 'text-green-400' : 'text-red-400'} sub={tt('esperado por el modelo {0}', signed(tr.expectedProfit))} />
          <Stat label="ROI" value={pctS(tr.roi)} tone={tr.roi > 0 ? 'text-green-400' : tr.roi < 0 ? 'text-red-400' : 'text-white'} sub={tt('sobre {0} apostados', money(tr.staked))} />
          <Stat label={tt('Acierto')} value={tr.hitRate == null ? '—' : `${(tr.hitRate * 100).toFixed(1)} %`} sub={tr.expHitRate == null ? '' : tt('esperado {0} %', (tr.expHitRate * 100).toFixed(1))} />
          <Stat label={tt('Liquidadas')} value={`${tr.won}/${tr.settled}`} sub={tt('{0} pendientes', tr.pending)} />
          <Stat label={tt('Peor racha (drawdown)')} value={tr.maxDrawdown ? `−${money(tr.maxDrawdown)}` : '—'} tone="text-amber-400" />
          <Stat label={tt('Apuestas recomendadas')} value={tr.bets} sub={tt('{0} análisis en total', rows.length)} />
        </div>

        {tr.curve.length >= 3 && (
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
            <div className="text-sm font-bold text-white mb-2">{tt('Evolución del beneficio')}</div>
            <div className="h-56">
              <ResponsiveContainer>
                <LineChart data={tr.curve.map((c, i) => ({ ...c, n: i }))}>
                  <CartesianGrid stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="n" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <ReferenceLine y={0} stroke="#475569" />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8 }} formatter={(v) => [money(v), tt('Beneficio')]} labelFormatter={(n) => tt('Apuesta {0}', n)} />
                  <Line dataKey="pl" stroke="#dc2626" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {tr.bySport.length > 0 && (
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 overflow-x-auto">
            <div className="text-sm font-bold text-white mb-2">{tt('Por deporte')}</div>
            <table className="w-full text-sm">
              <thead className="text-xs text-slate-500 uppercase"><tr><th className="p-2 text-left">{tt('Deporte')}</th><th className="p-2">{tt('Apuestas')}</th><th className="p-2">{tt('Acierto')}</th><th className="p-2">{tt('Apostado')}</th><th className="p-2">{tt('Beneficio')}</th><th className="p-2">ROI</th></tr></thead>
              <tbody>{tr.bySport.map(x => (
                <tr key={x.sport} className="border-t border-slate-800 text-center">
                  <td className="p-2 text-left text-white">{tt(x.sport)}</td><td className="p-2 font-mono">{x.n}</td><td className="p-2 font-mono">{((x.won / x.n) * 100).toFixed(0)} %</td>
                  <td className="p-2 font-mono">{money(x.staked)}</td><td className={`p-2 font-mono ${x.profit >= 0 ? 'text-green-400' : 'text-red-400'}`}>{signed(x.profit)}</td><td className="p-2 font-mono">{pctS(x.profit / x.staked)}</td>
                </tr>))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {FILTERS.map(([k, l]) => <button key={k} onClick={() => setFilter(k)} className={`text-xs px-3 py-1.5 rounded ${filter === k ? 'bg-red-700 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>{tt(l)}</button>)}
        </div>

        {shown.length === 0 ? (
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-12 text-center text-slate-400">{rows.length ? tt('Nada en este filtro.') : tt('Todavía no hay predicciones. Analiza un combate o partido y aparecerá aquí.')}</div>
        ) : (
          <div className="overflow-x-auto bg-slate-900/70 border border-slate-800 rounded-xl">
            <table className="w-full text-sm">
              <thead className="text-xs text-slate-400 uppercase"><tr>{['Fecha', 'Deporte', 'Selección', 'Cuota', 'Prob.', 'EV', 'Veredicto', 'Stake', 'Apostada', 'Resultado', 'Beneficio'].map(h => <th key={h} className="p-3 text-left">{tt(h)}</th>)}</tr></thead>
              <tbody>
                {shown.map(r => (
                  <tr key={r.id} className="border-t border-slate-800">
                    <td className="p-3 text-slate-500 font-mono text-xs whitespace-nowrap">{new Date(r.at).toLocaleString(LOCALE)}</td>
                    <td className="p-3 text-slate-400">{tt(r.sport)}</td>
                    <td className="p-3 text-white">{r.a}{r.b && <><span className="text-slate-500"> vs </span>{r.b}</>}</td>
                    <td className="p-3 font-mono">{fmtOdds(Number(r.odds))}</td>
                    <td className="p-3 font-mono">{(r.probability * 100).toFixed(1)} %</td>
                    <td className={`p-3 font-mono ${r.ev > 0 ? 'text-green-400' : 'text-red-400'}`}>{r.ev == null ? '—' : `${(r.ev * 100).toFixed(1)} %`}</td>
                    <td className={`p-3 font-bold ${r.verdict === 'APOSTAR' ? 'text-green-400' : 'text-slate-500'}`}>{tt(r.verdict)}</td>
                    <td className="p-3 font-mono">{r.stake > 0 ? money(r.stake) : '—'}</td>
                    <td className="p-3">
                      {r.stake > 0 && (
                        <button title={tt('Marcar como apostada')} onClick={() => set(r.id, r.placed ? { placed: false } : { placed: true, placedAt: new Date().toISOString() })} className={btn(r.placed, 'bg-red-700 text-white')}><Check className="w-4 h-4" /></button>
                      )}
                    </td>
                    <td className="p-3">
                      {r.stake > 0 && (
                        <div className="flex gap-1">
                          <button title={tt('Ganada')} onClick={() => set(r.id, { result: 'won', placed: true })} className={btn(r.result === 'won', 'bg-green-600 text-white')}><Check className="w-4 h-4" /></button>
                          <button title={tt('Perdida')} onClick={() => set(r.id, { result: 'lost', placed: true })} className={btn(r.result === 'lost', 'bg-red-600 text-white')}><X className="w-4 h-4" /></button>
                          <button title={tt('Nula / devuelta')} onClick={() => set(r.id, { result: 'void', placed: true })} className={btn(r.result === 'void', 'bg-slate-500 text-white')}><Ban className="w-4 h-4" /></button>
                          {r.result && <button title={tt('Deshacer')} onClick={() => set(r.id, { result: undefined })} className={btn(false)}><RotateCcw className="w-4 h-4" /></button>}
                        </div>
                      )}
                    </td>
                    <td className={`p-3 font-mono ${betProfit(r) > 0 ? 'text-green-400' : betProfit(r) < 0 ? 'text-red-400' : 'text-slate-500'}`}>{r.result ? signed(betProfit(r)) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
};

export default PredictionsHub;
