import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { BellRing, AlertTriangle, TrendingUp, Shield, Clock, X } from 'lucide-react';
import upcoming from '@/data/ufc_upcoming.json';
import { getFighter, winProbability } from '@/lib/ufcModel';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const ICON = { favorite: TrendingUp, chin: AlertTriangle, layoff: Clock, rookie: Shield, streak: AlertTriangle, close: BellRing };
const COLOR = { ALTA: 'text-red-400 border-red-500/30 bg-red-500/10', MEDIA: 'text-yellow-300 border-yellow-500/30 bg-yellow-500/10', INFO: 'text-slate-300 border-slate-600 bg-slate-800/50' };

const buildAlerts = () => {
  const out = [];
  const today = new Date();
  for (const e of upcoming) {
    for (const f of e.fights) {
      const A = getFighter(f.a_id), B = getFighter(f.b_id);
      if (!A || !B) continue;
      const p = winProbability(A, B);
      const link = `/ufc?a=${A.id}&b=${B.id}`;
      const ctx = `${e.name.split(':')[0]} · ${f.a} vs ${f.b}`;
      if (p >= 0.7 || p <= 0.3) out.push({ type: 'favorite', level: 'MEDIA', ctx, link, text: tt('Gran favorito según el modelo: {0} ({1} %). Si la casa lo paga por encima de {2}, hay valor.', p >= 0.5 ? A.name : B.name, (Math.max(p, 1 - p) * 100).toFixed(0), (1 / Math.max(p, 1 - p)).toFixed(2)) });
      if (Math.abs(p - 0.5) < 0.04) out.push({ type: 'close', level: 'INFO', ctx, link, text: tt('Combate muy igualado ({0}–{1}). Busca valor en el que pague más.', (p * 100).toFixed(0), ((1 - p) * 100).toFixed(0)) });
      for (const X of [A, B]) {
        const s = X.stats;
        if ((s.knocked_down ?? 0) >= 4 || (s.losses_ko ?? 0) >= 3) out.push({ type: 'chin', level: 'ALTA', ctx, link, text: tt('{0}: le han tumbado {1} veces y ha perdido {2} por KO. Mentón dudoso.', X.name, s.knocked_down, s.losses_ko) });
        if ((s.loss_streak ?? 0) >= 2) out.push({ type: 'streak', level: 'MEDIA', ctx, link, text: tt('{0} llega con {1} derrotas seguidas.', X.name, s.loss_streak) });
        if ((s.ufc_fights ?? 0) < 3) out.push({ type: 'rookie', level: 'INFO', ctx, link, text: tt('{0} solo tiene {1} combate(s) en UFC: la predicción es poco fiable.', X.name, s.ufc_fights) });
        if (X.last_fight_date) {
          const months = (today - new Date(X.last_fight_date)) / (1000 * 3600 * 24 * 30.4);
          if (months >= 14) out.push({ type: 'layoff', level: 'MEDIA', ctx, link, text: tt('{0} lleva {1} meses sin pelear (último: {2}). Riesgo de óxido.', X.name, Math.round(months), X.last_fight_date) });
        }
      }
    }
  }
  const order = { ALTA: 0, MEDIA: 1, INFO: 2 };
  return out.sort((a, b) => order[a.level] - order[b.level]).map((a, i) => ({ ...a, id: i }));
};

const AlertsPage = () => {
  const all = useMemo(buildAlerts, []);
  const [hidden, setHidden] = useState([]);
  const [lvl, setLvl] = useState('TODAS');
  const list = all.filter(a => !hidden.includes(a.id) && (lvl === 'TODAS' || a.level === lvl));

  return (
    <>
      <Helmet><title>{tt("Alertas · TRAZOPS")}</title></Helmet>
      <div className="p-8 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-900 rounded-lg flex items-center justify-center"><BellRing className="w-6 h-6 text-white" /></div>
          <div>
            <h1 className="text-4xl font-bold text-white">{tt("Alertas")}</h1>
            <p className="text-slate-400">{tt("Detectadas automáticamente en las próximas carteleras")}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {['TODAS', 'ALTA', 'MEDIA', 'INFO'].map(l => (
            <button key={l} onClick={() => setLvl(l)} className={`px-3 py-1.5 rounded text-sm ${lvl === l ? 'bg-red-700 text-white' : 'bg-slate-800 text-slate-300'}`}>
              {tt(l)} {l !== 'TODAS' && `(${all.filter(a => a.level === l && !hidden.includes(a.id)).length})`}
            </button>
          ))}
        </div>
        <div className="space-y-3">
          {list.length === 0 && <div className="text-slate-500">{tt("No hay alertas.")}</div>}
          {list.map(a => {
            const Icon = ICON[a.type];
            return (
              <div key={a.id} className={`flex items-start gap-3 p-4 rounded-lg border ${COLOR[a.level]}`}>
                <Icon className="w-5 h-5 mt-0.5 shrink-0" />
                <div className="flex-1">
                  <div className="text-xs opacity-70">{tt(a.level)} · {a.ctx}</div>
                  <div className="text-sm text-slate-100">{a.text}</div>
                  <Link to={a.link} className="text-xs underline opacity-80 hover:opacity-100">{tt("Analizar combate")}</Link>
                </div>
                <button onClick={() => setHidden(h => [...h, a.id])} className="opacity-60 hover:opacity-100"><X className="w-4 h-4" /></button>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default AlertsPage;
