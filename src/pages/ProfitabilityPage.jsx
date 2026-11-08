import React from 'react';
import { Helmet } from 'react-helmet';
import { TrendingUp, AlertTriangle } from 'lucide-react';
import P from '@/data/sports/profitability.json';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const pct = (x, d = 1) => (x == null ? '—' : `${(x * 100).toFixed(d)} %`);
const roiTone = (r) => (r == null ? 'text-slate-500' : r > 0.02 ? 'text-green-400' : r > 0 ? 'text-yellow-300' : 'text-red-400');

const ProfitabilityPage = () => {
  const sports = P.sports;
  return (
    <>
      <Helmet><title>{tt("¿Dónde se gana más? · TRAZOPS")}</title></Helmet>
      <div className="p-8 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-900 rounded-lg flex items-center justify-center"><TrendingUp className="w-6 h-6 text-white" /></div>
          <div>
            <h1 className="text-4xl font-bold text-white">{tt("¿Qué deporte da más dinero?")}</h1>
            <p className="text-slate-400">{tt("Backtest con cuotas reales: los modelos se entrenan con el pasado y se prueban en temporadas que no han visto")}</p>
          </div>
        </div>

        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6 overflow-x-auto">
          <h2 className="text-xl font-bold text-white mb-3">{tt("Comparativa por deporte")}</h2>
          <table className="w-full text-sm">
            <thead className="text-xs text-slate-500 uppercase">
              <tr>
                <th className="p-2 text-left">{tt("Deporte")}</th><th className="p-2">{tt("Margen casa")}</th><th className="p-2">{tt("Acierto modelo")}</th><th className="p-2">{tt("Acierto cuotas")}</th>
                <th className="p-2 text-left">{tt("Mejor estrategia probada")}</th><th className="p-2">ROI</th><th className="p-2">{tt("Rango 90 %")}</th><th className="p-2">{tt("Apuestas")}</th><th className="p-2">{tt("Unidades/año")}</th>
              </tr>
            </thead>
            <tbody>
              {sports.map(s => {
                const b = s.best || {};
                return (
                  <tr key={s.key} className="border-t border-slate-800">
                    <td className="p-2 text-white font-semibold">{tt(s.sport)}<div className="text-[11px] text-slate-500 font-normal">{tt('{0} partidos de prueba', s.test_matches?.toLocaleString(LOCALE))} · {tt(s.period)}</div></td>
                    <td className="p-2 text-center font-mono">{pct(s.margin)}</td>
                    <td className="p-2 text-center font-mono">{pct(s.model_acc)}</td>
                    <td className="p-2 text-center font-mono">{pct(s.market_acc)}</td>
                    <td className="p-2 text-slate-300 text-xs">{b.strategy ? `${tt(b.strategy)} · EV > ${(b.threshold * 100).toFixed(0)} %` : s.no_odds ? tt('Sin cuotas históricas suficientes') : '—'}</td>
                    <td className={`p-2 text-center font-mono font-bold ${roiTone(b.roi)}`}>{b.roi == null ? '—' : `${b.roi > 0 ? '+' : ''}${(b.roi * 100).toFixed(1)} %`}</td>
                    <td className="p-2 text-center font-mono text-xs text-slate-400">{b.roi_p5 == null ? '—' : `${(b.roi_p5 * 100).toFixed(1)} … ${(b.roi_p95 * 100).toFixed(1)}`}</td>
                    <td className="p-2 text-center font-mono">{b.bets ?? '—'}</td>
                    <td className={`p-2 text-center font-mono ${roiTone(b.roi)}`}>{s.units_year ?? '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="text-xs text-slate-500 mt-3">{tt('ROI: beneficio por cada unidad apostada (apuesta plana). «Rango 90 %»: si el extremo bajo es negativo, el resultado todavía puede ser suerte. «Unidades/año»: ROI × apuestas al año que daría esa estrategia (1 unidad = lo que apuestes cada vez).')}</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6">
            <h2 className="text-xl font-bold text-white mb-1">{tt("Fútbol: ligas donde más rinde el modelo")}</h2>
            <p className="text-xs text-slate-500 mb-3">{tt("Modelo + mercado, apostando a la mejor cuota disponible, 2022–2026")}</p>
            <table className="w-full text-sm">
              <thead className="text-xs text-slate-500"><tr><th className="text-left p-1">{tt("Liga")}</th><th className="p-1">{tt("Margen")}</th><th className="p-1">{tt("Apuestas")}</th><th className="p-1">ROI</th><th className="p-1">{tt("Rango 90 %")}</th></tr></thead>
              <tbody>
                {P.football_leagues.slice(0, 15).map(l => (
                  <tr key={l.code} className="border-t border-slate-800">
                    <td className="p-1 text-slate-200">{tt(l.league)}</td>
                    <td className="p-1 text-center font-mono text-slate-400">{pct(l.margin)}</td>
                    <td className="p-1 text-center font-mono">{l.bets_comb_best}</td>
                    <td className={`p-1 text-center font-mono font-bold ${roiTone(l.roi_comb_best)}`}>{l.roi_comb_best > 0 ? '+' : ''}{(l.roi_comb_best * 100).toFixed(1)} %</td>
                    <td className="p-1 text-center font-mono text-xs text-slate-500">{(l.roi_comb_best_p5 * 100).toFixed(0)} … {(l.roi_comb_best_p95 * 100).toFixed(0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-6">
            <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6">
              <h2 className="text-xl font-bold text-white mb-1">{tt("Fútbol: margen de la casa por liga")}</h2>
              <p className="text-xs text-slate-500 mb-3">{tt("Cuanto menor, más de tu ventaja te quedas")}</p>
              <div className="grid grid-cols-2 gap-x-6 text-sm">
                {P.football_margin_by_league.map(l => (
                  <div key={l.code} className="flex justify-between py-0.5"><span className="text-slate-300 truncate">{tt(l.league)}</span><span className="font-mono text-slate-400">{pct(l.margin)}</span></div>
                ))}
              </div>
            </div>
            {P.tennis_longshot?.length > 0 && (
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-1">{tt("Tenis: apostar a ciegas por tramo de cuota")}</h2>
                <p className="text-xs text-slate-500 mb-3">{tt("ROI de apostar a todo lo que tiene esa cuota (sesgo favorito–sorpresa)")}</p>
                {P.tennis_longshot.map(r => (
                  <div key={r.odds} className="flex justify-between text-sm py-0.5"><span className="text-slate-300">{tt('Cuota')} {r.odds}</span><span className={`font-mono ${roiTone(r.roi_blind)}`}>{(r.roi_blind * 100).toFixed(1)} % <span className="text-slate-600">({r.bets})</span></span></div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-5 text-sm text-yellow-100 flex gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 text-yellow-400" />
          <div>
            {tt('Un backtest positivo no garantiza beneficios. Las casas «blandas» limitan rápido a quien gana. «Mejor cuota» supone tener cuenta en muchas casas y llegar a tiempo. Y las rachas negativas de varias semanas son normales incluso con ventaja real.')}
            {isEN ? ' Only bet what you can afford to lose. 21+. Gambling problem? Call 1-800-GAMBLER.' : ' Apuesta solo lo que puedas permitirte perder. Si el juego deja de ser un entretenimiento: jugarbien.es.'}
          </div>
        </div>
      </div>
    </>
  );
};

export default ProfitabilityPage;
