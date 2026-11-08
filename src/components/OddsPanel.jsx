import React, { useState, useEffect } from 'react';
import { loadSettings, expectedValue, kellyStake, evLabel, addHistory, discipline } from '@/lib/ufcModel';
import DisciplineBanner from '@/components/DisciplineBanner';
import { americanToDecimal } from '@/lib/sportsModels';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT, fmtOdds } from '@/i18n/tt';

/**
 * Panel genérico de cuotas: recibe las selecciones con la probabilidad del modelo,
 * deja meter la cuota de cada una (decimal o americana) y calcula margen, EV, ventaja y stake Kelly.
 * selections: [{ key, label, p }]
 */
const OddsPanel = ({ sport, title, selections, initialOdds = {}, matchLabel, combine, combineNote, useEdge = true }) => {
  const s = loadSettings();
  const [tick, setTick] = useState(0);
  const disc = discipline(s);
  const [fmt, setFmt] = useState(DEFAULT_ODDS_FMT);
  const [odds, setOdds] = useState(initialOdds);
  const [saved, setSaved] = useState(false);
  useEffect(() => { setOdds(initialOdds); setSaved(false); }, [JSON.stringify(initialOdds), matchLabel]);

  const dec = (k) => {
    const v = parseFloat(String(odds[k] ?? '').replace(',', '.'));
    if (!Number.isFinite(v)) return NaN;
    return fmt === 'us' ? (v !== 0 ? americanToDecimal(v) : NaN) : v;
  };
  const ds = selections.map(x => dec(x.key));
  const all = ds.every(o => o > 1);
  const inv = all ? ds.map(o => 1 / o) : null;
  const book = inv ? inv.reduce((a, b) => a + b, 0) : null;
  const fair = inv ? inv.map(v => v / book) : null;
  const final = fair && combine ? combine(fair) : null;   // modelo + mercado

  const rows = selections.map((x, i) => {
    const o = ds[i];
    const pu = final ? final[i] : x.p;          // probabilidad con la que se decide
    const ev = o > 1 ? expectedValue(pu, o) : null;
    const edge = fair ? (pu - fair[i]) * 100 : null;
    const k0 = o > 1 ? kellyStake(pu, o, s.bankroll, s.kellyFraction) : { stake: 0, pct: 0 };
    const k = { ...k0, stake: Math.min(k0.stake, disc.left) };   // nunca pasar del límite diario
    const value = ev != null && ev > s.minEv && (!useEdge || edge == null || edge >= (s.minEdge ?? 5));
    const bet = value && !disc.defensive && k.stake > 0;
    return { ...x, pu, o, ev, edge, k, bet, value };
  });
  const best = rows.filter(r => r.bet).sort((a, b) => b.ev - a.ev)[0];

  const save = () => {
    rows.filter(r => r.o > 1).forEach(r => addHistory({ sport, a: `${matchLabel} · ${r.label}`, b: '', odds: r.o, probability: r.pu, model: r.p, ev: r.ev, verdict: r.bet ? 'APOSTAR' : 'NO APOSTAR', stake: r.bet ? +r.k.stake.toFixed(2) : 0 }));
    setSaved(true); setTick(t => t + 1);
  };

  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6 space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <h2 className="text-xl font-bold text-white">{title || tt("Cuotas y valor")}</h2>
        <select value={fmt} onChange={e => { setFmt(e.target.value); setOdds({}); }} className="text-xs p-1.5 rounded bg-slate-800 border border-slate-700 text-slate-300">
          <option value="dec">{tt("Cuota decimal (1.85)")}</option><option value="us">{tt("Cuota americana (-150 / +130)")}</option>
        </select>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-xs text-slate-500 uppercase">
            <tr><th className="text-left p-2">{tt("Selección")}</th><th className="p-2">{tt("Modelo")}</th><th className="p-2">{tt("Cuota justa")}</th><th className="p-2">{tt("Tu cuota")}</th><th className="p-2">{tt("Mercado sin margen")}</th>{combine && <th className="p-2">{tt("Final (modelo + mercado)")}</th>}<th className="p-2">{tt("Ventaja")}</th><th className="p-2">EV</th><th className="p-2">{tt("Stake")}</th></tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.key} className={`border-t border-slate-800 ${r.bet ? 'bg-green-500/10' : ''}`}>
                <td className="p-2 text-white font-semibold">{r.label}</td>
                <td className="p-2 text-center font-mono">{(r.p * 100).toFixed(1)} %</td>
                <td className="p-2 text-center font-mono text-slate-400">{fmtOdds(1 / r.p)}</td>
                <td className="p-2 text-center">
                  <input value={odds[r.key] ?? ''} onChange={e => setOdds(o => ({ ...o, [r.key]: e.target.value }))} placeholder="—"
                    className="w-20 p-1 rounded bg-slate-800 border border-slate-700 text-white text-center" />
                </td>
                <td className="p-2 text-center font-mono text-slate-400">{fair ? `${(fair[rows.indexOf(r)] * 100).toFixed(1)} %` : '—'}</td>
                {combine && <td className="p-2 text-center font-mono text-white font-semibold">{final ? `${(r.pu * 100).toFixed(1)} %` : '—'}</td>}
                <td className={`p-2 text-center font-mono ${r.edge > 0 ? 'text-green-400' : 'text-slate-400'}`}>{r.edge == null ? '—' : `${r.edge > 0 ? '+' : ''}${r.edge.toFixed(1)}`}</td>
                <td className={`p-2 text-center font-mono ${r.ev > 0 ? 'text-green-400' : 'text-red-400'}`}>{r.ev == null ? '—' : `${(r.ev * 100).toFixed(1)} %`}<div className="text-[10px]">{r.ev != null && tt(evLabel(r.ev))}</div></td>
                <td className="p-2 text-center font-mono">{r.bet ? money(r.k.stake) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {disc.defensive && <DisciplineBanner compact tick={tick} />}
      {disc.defensive && rows.some(r => r.value) && <p className="text-xs text-amber-400">{tt('Hay valor en esta apuesta, pero hoy estás en día defensivo: no se recomienda stake.')}</p>}
      {combine && <p className="text-xs text-slate-500">{combineNote || tt('Con todas las cuotas puestas, la decisión usa la combinación modelo + mercado, que es lo que ha dado beneficio en el backtest. El modelo solo, contra las cuotas, pierde dinero.')}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className={`text-sm ${best ? 'text-green-300' : 'text-slate-400'}`}>
          {book ? tt('Margen de la casa: {0} %. ', ((book - 1) * 100).toFixed(1)) : tt('Pon todas las cuotas para ver el margen de la casa. ')}
          {best ? <b>{tt('Apuesta recomendada: {0} a {1} → {2} (EV {3} %).', best.label, fmtOdds(best.o), money(best.k.stake), (best.ev * 100).toFixed(1))}</b>
            : rows.some(r => r.o > 1) ? tt('Sin apuesta con valor suficiente según tus ajustes.') : ''}
        </div>
        {rows.some(r => r.o > 1) && <button onClick={save} disabled={saved} className="text-xs px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-50">{saved ? tt("Guardado en el historial") : tt("Guardar en el historial")}</button>}
      </div>
    </div>
  );
};

export default OddsPanel;
