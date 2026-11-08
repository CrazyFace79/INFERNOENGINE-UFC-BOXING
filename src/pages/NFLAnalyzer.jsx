import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Shield } from 'lucide-react';
import { NFL, nflProb, nflRaw, blend2, americanToDecimal } from '@/lib/sportsModels';
import { expectedValue, loadSettings } from '@/lib/ufcModel';
import OddsPanel from '@/components/OddsPanel';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const teams = NFL.teams;
const byCode = Object.fromEntries(teams.map(t => [t.code, t]));
const Form = ({ f }) => <span className="font-mono">{f.split('').map((c, i) => <span key={i} className={c === 'W' ? 'text-green-400' : c === 'T' ? 'text-slate-400' : 'text-red-400'}>{c === 'W' ? tt('V') : c === 'T' ? tt('E') : tt('D')}</span>)}</span>;

const NFLAnalyzer = () => {
  const weeks = [...new Set(NFL.upcoming.map(g => g.week))];
  const [week, setWeek] = useState(weeks[0]);
  const [home, setHome] = useState(teams[0]);
  const [away, setAway] = useState(teams[1]);
  const [ml, setMl] = useState({});
  const s = loadSettings();
  const games = useMemo(() => NFL.upcoming.filter(g => g.week === week).map(g => {
    const H = byCode[g.home], A = byCode[g.away];
    const p = H && A ? nflProb(H, A) : g.p_home;
    const oh = g.ml_home != null ? americanToDecimal(g.ml_home) : null, oa = g.ml_away != null ? americanToDecimal(g.ml_away) : null;
    const fairH = oh && oa ? (1 / oh) / (1 / oh + 1 / oa) : null;
    const pf = fairH != null && H && A ? blend2(nflRaw(H, A), fairH, NFL.comb) : null;   // modelo + mercado
    const evH = pf != null ? expectedValue(pf, oh) : null, evA = pf != null ? expectedValue(1 - pf, oa) : null;
    return { ...g, p, pf, oh, oa, fairH, evH, evA };
  }), [week]);
  const p = nflProb(home, away);
  const analyze = (g) => { setHome(byCode[g.home]); setAway(byCode[g.away]); setMl(g.ml_home != null ? { h: String(g.oh.toFixed(2)), a: String(g.oa.toFixed(2)) } : {}); window.scrollTo({ top: 99999, behavior: 'smooth' }); };

  return (
    <>
      <Helmet><title>NFL · TRAZOPS</title></Helmet>
      <div className="p-8 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-900 rounded-lg flex items-center justify-center"><Shield className="w-6 h-6 text-white" /></div>
          <div>
            <h1 className="text-4xl font-bold text-white">NFL</h1>
            <p className="text-slate-400">{tt('Temporada {0} · resultados hasta el {1} · Elo con margen de puntos y regresión entre temporadas', NFL.season, new Date(NFL.updated).toLocaleDateString(LOCALE))}</p>
          </div>
        </div>

        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-3">
            <h2 className="text-xl font-bold text-white">{tt("Próximos partidos")}</h2>
            <div className="flex flex-wrap gap-1">{weeks.map(w => <button key={w} onClick={() => setWeek(w)} className={`px-2.5 py-1 rounded text-sm ${w === week ? 'bg-red-700 text-white' : 'bg-slate-800 text-slate-300'}`}>{tt('S{0}', w)}</button>)}</div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs text-slate-500 uppercase"><tr><th className="p-2 text-left">{tt("Fecha")}</th><th className="p-2 text-right">{tt("Visitante")}</th><th className="p-2">{tt("Modelo")}</th><th className="p-2 text-left">{tt("Local")}</th><th className="p-2">Moneyline</th><th className="p-2">{tt("Mercado")}</th><th className="p-2">{tt("Final")}</th><th className="p-2">{tt("EV mejor lado")}</th><th /></tr></thead>
              <tbody>
                {games.map((g, i) => {
                  const best = g.evH != null && g.evA != null ? (g.evH > g.evA ? ['local', g.evH] : ['visitante', g.evA]) : null;
                  return (
                    <tr key={i} className={`border-t border-slate-800 ${best && best[1] > s.minEv ? 'bg-green-500/10' : ''}`}>
                      <td className="p-2 text-slate-400 whitespace-nowrap">{g.date.slice(5)} {g.time}</td>
                      <td className={`p-2 text-right ${g.p < 0.5 ? 'text-white font-semibold' : 'text-slate-300'}`}>{g.away_name}</td>
                      <td className="p-2 text-center font-mono text-red-400">{((1 - g.p) * 100).toFixed(0)}–{(g.p * 100).toFixed(0)}</td>
                      <td className={`p-2 ${g.p >= 0.5 ? 'text-white font-semibold' : 'text-slate-300'}`}>{g.home_name}</td>
                      <td className="p-2 text-center font-mono text-slate-400">{g.ml_away != null ? `${g.ml_away > 0 ? '+' : ''}${g.ml_away} / ${g.ml_home > 0 ? '+' : ''}${g.ml_home}` : '—'}</td>
                      <td className="p-2 text-center font-mono text-slate-400">{g.fairH != null ? `${((1 - g.fairH) * 100).toFixed(0)}–${(g.fairH * 100).toFixed(0)}` : '—'}</td>
                      <td className="p-2 text-center font-mono text-white">{g.pf != null ? `${((1 - g.pf) * 100).toFixed(0)}–${(g.pf * 100).toFixed(0)}` : '—'}</td>
                      <td className={`p-2 text-center font-mono ${best && best[1] > 0 ? 'text-green-400' : 'text-slate-500'}`}>{best ? `${(best[1] * 100).toFixed(1)} % (${tt(best[0])})` : '—'}</td>
                      <td className="p-2"><button onClick={() => analyze(g)} className="text-xs px-2 py-1 rounded bg-red-700 hover:bg-red-600 text-white">{tt("Analizar")}</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500 mt-2">{tt("«Final» combina el Elo con la cuota sin margen (lo que mejor ha funcionado en el backtest; el Elo solo pierde dinero contra el mercado). Si el Elo y el mercado discrepan mucho, suele haber una lesión o noticia que el Elo no conoce. Las moneylines solo están para la jornada más cercana.")}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm text-slate-300">{tt('Visitante')}<select value={away.code} onChange={e => byCode[e.target.value] !== home && setAway(byCode[e.target.value])} className="mt-1 w-full p-2 rounded-md bg-slate-800 border border-slate-700 text-white">{teams.map(t => <option key={t.code} value={t.code}>{t.name}</option>)}</select></label>
              <label className="text-sm text-slate-300">{tt('Local')}<select value={home.code} onChange={e => byCode[e.target.value] !== away && setHome(byCode[e.target.value])} className="mt-1 w-full p-2 rounded-md bg-slate-800 border border-slate-700 text-white">{teams.map(t => <option key={t.code} value={t.code}>{t.name}</option>)}</select></label>
            </div>
            <div className="flex h-4 rounded overflow-hidden"><div className="bg-slate-500" style={{ width: `${(1 - p) * 100}%` }} /><div className="bg-red-600" style={{ width: `${p * 100}%` }} /></div>
            <div className="flex justify-between font-mono text-2xl"><span className="text-slate-300">{((1 - p) * 100).toFixed(1)} %</span><span className="text-red-400">{(p * 100).toFixed(1)} %</span></div>
            <div className="text-sm text-slate-400">{away.name}: Elo {away.elo} · <Form f={away.form} /><br />{home.name}: Elo {home.elo} · <Form f={home.form} /></div>
          </div>
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6">
            <h2 className="font-bold text-white mb-2">{tt("Ranking Elo")}</h2>
            <div className="grid grid-cols-2 gap-x-6 text-sm max-h-72 overflow-y-auto">
              {teams.map(t => <div key={t.code} className="flex justify-between py-0.5"><span className="text-slate-300"><span className="text-slate-600 inline-block w-6">{t.elo_rank}</span>{t.name}</span><span className="font-mono text-slate-400">{t.elo}</span></div>)}
            </div>
          </div>
        </div>
        <OddsPanel sport="NFL" matchLabel={`${away.name} @ ${home.name}`} initialOdds={ml} selections={[{ key: 'a', label: away.name, p: 1 - p }, { key: 'h', label: home.name, p }]}
          combine={(fair) => { const pf = blend2(nflRaw(home, away), fair[1], NFL.comb); return [1 - pf, pf]; }} />
      </div>
    </>
  );
};

export default NFLAnalyzer;
