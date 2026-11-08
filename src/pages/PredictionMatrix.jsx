import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Grid3X3, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { fetchMmaOdds, getOddsKey, oddsFor } from '@/lib/oddsApi';
import upcoming from '@/data/ufc_upcoming.json';
import { enrichFight } from '@/pages/UpcomingEventsPage';
import { expectedValue, kellyStake, loadSettings, fairOdds, noVig, evLabel } from '@/lib/ufcModel';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT, fmtOdds } from '@/i18n/tt';

const pct = (x) => (x == null ? '—' : `${(x * 100).toFixed(1)} %`);
const evColor = (ev) => (ev == null ? 'text-slate-500' : ev > 0.05 ? 'text-green-400 font-bold' : ev > 0 ? 'text-yellow-400' : 'text-red-400');

const PredictionMatrix = () => {
  const settings = loadSettings();
  const fights = useMemo(() => upcoming.flatMap(e => e.fights.map(f => ({ ...enrichFight(f), event: e.name.split(':')[0], date: e.date }))).filter(f => f.p != null), []);
  const [odds, setOdds] = useState({});
  const setO = (k, v) => setOdds(o => ({ ...o, [k]: v }));
  const [books, setBooks] = useState({});
  const [status, setStatus] = useState(null);
  const hasKey = !!getOddsKey();
  const loadLive = async () => {
    setStatus({ busy: true, msg: tt("Cargando cuotas…") });
    try {
      const { fights: live, remaining } = await fetchMmaOdds();
      const next = {}, bk = {};
      let n = 0;
      fights.forEach((f, i) => {
        const o = oddsFor(live, f.a_id, f.b_id);
        if (o?.a && o?.b) { next[`${i}a`] = String(o.a.price); next[`${i}b`] = String(o.b.price); bk[`${i}a`] = o.a.book; bk[`${i}b`] = o.b.book; n++; }
      });
      setOdds(x => ({ ...x, ...next })); setBooks(bk);
      setStatus({ ok: true, msg: tt('Cuotas cargadas en {0} de {1} combates (mejor cuota entre casas). Peticiones restantes: {2}.', n, fights.length, remaining ?? '—') });
    } catch (e) { setStatus({ ok: false, msg: e.message }); }
  };

  return (
    <>
      <Helmet><title>{tt("Matriz de predicciones · TRAZOPS")}</title></Helmet>
      <div className="p-8 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-900 rounded-lg flex items-center justify-center"><Grid3X3 className="w-6 h-6 text-white" /></div>
          <div>
            <h1 className="text-4xl font-bold text-white">{tt("Matriz de predicciones")}</h1>
            <p className="text-slate-400">{tt('Todos los combates anunciados. Escribe las cuotas decimales de tu casa y la matriz calcula EV, margen de la casa y stake Kelly ({0} % Kelly · banca {1}).', (settings.kellyFraction * 100).toFixed(0), money(settings.bankroll, 0))}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {hasKey ? (
            <button onClick={loadLive} disabled={status?.busy} className="flex items-center gap-2 px-4 py-2 rounded-md bg-red-700 hover:bg-red-600 text-white text-sm font-semibold disabled:opacity-50"><RefreshCw className={`w-4 h-4 ${status?.busy ? 'animate-spin' : ''}`} />{tt("Cargar cuotas en vivo")}</button>
          ) : (
            <span className="text-sm text-slate-400">{tt('¿Quieres que las cuotas se rellenen solas? Pon tu clave de The Odds API en')} <Link to="/api-keys" className="text-red-400 underline">API Keys</Link>.</span>
          )}
          {status && !status.busy && <span className={`text-sm ${status.ok ? 'text-green-400' : 'text-red-400'}`}>{status.msg}</span>}
        </div>
        <div className="overflow-x-auto bg-slate-900/70 border border-slate-800 rounded-xl">
          <table className="w-full text-sm">
            <thead className="text-xs text-slate-400 uppercase bg-slate-900">
              <tr>
                <th className="p-3 text-left">{tt("Evento")}</th><th className="p-3 text-left">{tt("Luchador")}</th><th className="p-3">{tt("Modelo")}</th><th className="p-3">{tt("Cuota justa")}</th>
                <th className="p-3">{tt("Tu cuota")}</th><th className="p-3">{tt("Mercado sin margen")}</th><th className="p-3">EV</th><th className="p-3">{tt("Stake")}</th>
              </tr>
            </thead>
            <tbody>
              {fights.map((f, i) => {
                const oa = parseFloat(odds[`${i}a`]), ob = parseFloat(odds[`${i}b`]);
                const mkt = noVig(oa, ob);
                return ['a', 'b'].map(side => {
                  const name = side === 'a' ? f.a : f.b;
                  const p = side === 'a' ? f.p : 1 - f.p;
                  const o = side === 'a' ? oa : ob;
                  const ev = o > 1 ? expectedValue(p, o) : null;
                  const k = o > 1 ? kellyStake(p, o, settings.bankroll, settings.kellyFraction) : null;
                  return (
                    <tr key={`${i}${side}`} className={side === 'a' ? 'border-t border-slate-800' : ''}>
                      {side === 'a' && <td rowSpan={2} className="p-3 text-slate-400 align-top">{f.event}<div className="text-xs text-slate-600">{f.weight_class}</div></td>}
                      <td className={`p-3 ${p >= 0.5 ? 'text-white font-semibold' : 'text-slate-300'}`}>{name}</td>
                      <td className="p-3 text-center font-mono">{pct(p)}</td>
                      <td className="p-3 text-center font-mono text-slate-400">{fmtOdds(fairOdds(p))}</td>
                      <td className="p-3 text-center">
                        <input type="number" step="0.01" min="1.01" placeholder="—" value={odds[`${i}${side}`] || ''} onChange={e => setO(`${i}${side}`, e.target.value)}
                          className="w-20 p-1 rounded bg-slate-800 border border-slate-700 text-white text-center" />
                        {books[`${i}${side}`] && <div className="text-[10px] text-slate-500">{books[`${i}${side}`]}</div>}
                      </td>
                      <td className="p-3 text-center font-mono text-slate-400">{mkt ? pct(side === 'a' ? mkt.a : mkt.b) : '—'}{mkt && side === 'a' && <div className="text-[10px] text-slate-600">{tt('margen')} {(mkt.margin * 100).toFixed(1)} %</div>}</td>
                      <td className={`p-3 text-center font-mono ${evColor(ev)}`}>{ev == null ? '—' : `${(ev * 100).toFixed(1)} %`}<div className="text-[10px]">{ev != null && tt(evLabel(ev))}</div></td>
                      <td className="p-3 text-center font-mono">{k && k.stake > 0 ? money(k.stake) : '—'}</td>
                    </tr>
                  );
                });
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default PredictionMatrix;
