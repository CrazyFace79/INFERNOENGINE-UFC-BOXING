import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { Zap } from 'lucide-react';
import { loadSettings, expectedValue, kellyStake, evLabel, americanToDecimal } from '@/lib/ufcModel';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT, fmtOdds } from '@/i18n/tt';

const Stat = ({ label, value, sub, tone = 'text-white' }) => (
  <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-5">
    <div className="text-sm text-slate-400">{label}</div>
    <div className={`text-3xl font-black mt-1 ${tone}`}>{value}</div>
    {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
  </div>
);
const inp = 'w-full p-2 rounded-md bg-slate-800 border border-slate-700 text-white';

const GodModeCenter = () => {
  const s = loadSettings();
  const [prob, setProb] = useState(55);
  const [oddsStr, setOddsStr] = useState(DEFAULT_ODDS_FMT === 'us' ? '+100' : '2.00');
  const [fmt, setFmt] = useState(DEFAULT_ODDS_FMT);
  const [bank, setBank] = useState(s.bankroll);
  const [frac, setFrac] = useState(s.kellyFraction);

  const raw = parseFloat(String(oddsStr).replace(',', '.'));
  const odds = fmt === 'us' ? (Number.isFinite(raw) && raw !== 0 ? americanToDecimal(raw) : NaN) : raw;
  const p = Math.min(0.99, Math.max(0.01, prob / 100));
  const valid = odds > 1;
  const ev = valid ? expectedValue(p, odds) : null;
  const k = valid ? kellyStake(p, odds, bank, frac) : { stake: 0, pct: 0 };
  const implied = valid ? 1 / odds : null;
  const breakEven = valid ? (1 / odds) * 100 : null;

  return (
    <>
      <Helmet><title>{tt("Calculadora · TRAZOPS")}</title></Helmet>
      <div className="p-8 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-900 rounded-lg flex items-center justify-center"><Zap className="w-6 h-6 text-white" /></div>
          <div>
            <h1 className="text-4xl font-bold text-white">{tt("Calculadora EV / Kelly")}</h1>
            <p className="text-slate-400">{tt("Para cualquier apuesta: pon tu probabilidad y la cuota. Se calcula al momento.")}</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6 space-y-5">
            <div>
              <label className="text-sm text-white font-semibold">{tt('Tu probabilidad: {0} %', prob)}</label>
              <input type="range" min="1" max="99" value={prob} onChange={e => setProb(parseInt(e.target.value, 10))} className="w-full accent-red-600 mt-2" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="text-sm text-white font-semibold">{tt("Cuota")}</label>
                <input value={oddsStr} onChange={e => setOddsStr(e.target.value)} className={`${inp} mt-1`} />
              </div>
              <div>
                <label className="text-sm text-white font-semibold">{tt("Formato")}</label>
                <select value={fmt} onChange={e => setFmt(e.target.value)} className={`${inp} mt-1`}>
                  <option value="dec">{tt("Decimal")}</option><option value="us">{tt("Americana")}</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-sm text-white font-semibold">{tt('Banca ({0})', CUR)}</label>
                <input type="number" min="0" value={bank} onChange={e => setBank(Math.max(0, parseFloat(e.target.value) || 0))} className={`${inp} mt-1`} />
              </div>
              <div>
                <label className="text-sm text-white font-semibold">Kelly: {(frac * 100).toFixed(0)} %</label>
                <input type="range" min="0.05" max="1" step="0.05" value={frac} onChange={e => setFrac(parseFloat(e.target.value))} className="w-full accent-red-600 mt-3" />
              </div>
            </div>
            {!valid && <p className="text-sm text-red-400">{tt("Cuota no válida (decimal mayor que 1, o americana tipo -150 / +130).")}</p>}
            <p className="text-xs text-slate-500">{tt('¿No sabes la probabilidad? Usa los analizadores de cada deporte, que la calculan con el modelo.')}</p>
          </div>

          <div className="lg:col-span-2 grid sm:grid-cols-2 gap-4 content-start">
            <Stat label={tt('Valor esperado por cada {0}', money(100, 0))} value={ev == null ? '—' : `${ev >= 0 ? '+' : '−'}${money(Math.abs(ev * 100))}`} sub={ev == null ? '' : `EV ${(ev * 100).toFixed(1)} % · ${tt(evLabel(ev))}`} tone={ev > 0 ? 'text-green-400' : 'text-red-400'} />
            <Stat label={tt("Stake Kelly recomendado")} value={money(k.stake)} sub={tt('{0} % de la banca', k.pct.toFixed(2))} tone="text-amber-400" />
            <Stat label={tt("Cuota decimal")} value={valid ? odds.toFixed(2) : '—'} sub={valid ? tt('probabilidad implícita {0} %', (implied * 100).toFixed(1)) : ''} />
            <Stat label={tt("Cuota justa según tu probabilidad")} value={fmtOdds(1 / p)} sub={breakEven ? tt('necesitas acertar más del {0} % para ganar dinero', breakEven.toFixed(1)) : ''} />
            <div className={`sm:col-span-2 rounded-xl p-5 border ${ev > s.minEv ? 'border-green-500/40 bg-green-500/10 text-green-300' : 'border-red-500/30 bg-red-500/10 text-red-300'}`}>
              <div className="text-2xl font-black">{ev == null ? '—' : ev > s.minEv ? tt('APOSTAR') : tt('NO APOSTAR')}</div>
              <div className="text-sm mt-1 text-slate-300">
                {ev == null ? tt('Introduce una cuota válida.') : ev > s.minEv
                  ? tt('Tu ventaja ({0} %) supera tu mínimo del {1} %. Apuesta {2}.', (ev * 100).toFixed(1), (s.minEv * 100).toFixed(0), money(k.stake))
                  : tt('La ventaja ({0} %) no llega a tu mínimo del {1} % (cámbialo en Ajustes del modelo).', (ev * 100).toFixed(1), (s.minEv * 100).toFixed(0))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default GodModeCenter;
