import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, MapPin, Swords } from 'lucide-react';
import upcoming from '@/data/ufc_upcoming.json';
import { getFighter, winProbability, fairOdds } from '@/lib/ufcModel';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT, fmtOdds } from '@/i18n/tt';

const fmtDate = (d) => { const t = new Date(d + 'T12:00:00').toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); return t.charAt(0).toUpperCase() + t.slice(1); };

export const enrichFight = (f) => {
  const A = getFighter(f.a_id), B = getFighter(f.b_id);
  const p = A && B ? winProbability(A, B) : null;
  return { ...f, A, B, p };
};

const FightRow = ({ f, onAnalyze }) => {
  const fav = f.p == null ? null : f.p >= 0.5 ? 'a' : 'b';
  const pa = f.p, pb = f.p == null ? null : 1 - f.p;
  return (
    <div className="grid grid-cols-12 items-center gap-2 py-3 border-b border-slate-800 last:border-0">
      <div className="col-span-12 md:col-span-2 text-xs text-slate-500">{tt(f.segment)}<br />{f.weight_class}</div>
      <div className={`col-span-5 md:col-span-3 text-right ${fav === 'a' ? 'text-white font-bold' : 'text-slate-300'}`}>
        {f.a}<div className="text-xs text-slate-500 font-normal">{f.A?.record} · Elo {f.A?.elo ?? '—'}</div>
      </div>
      <div className="col-span-2 md:col-span-2 text-center">
        {pa != null ? (
          <>
            <div className="flex h-2 rounded overflow-hidden bg-slate-800">
              <div className="bg-red-600" style={{ width: `${pa * 100}%` }} />
              <div className="bg-slate-500" style={{ width: `${pb * 100}%` }} />
            </div>
            <div className="text-xs mt-1 font-mono text-slate-400">{(pa * 100).toFixed(0)}–{(pb * 100).toFixed(0)}</div>
          </>
        ) : <span className="text-xs text-slate-500">{tt("sin datos")}</span>}
      </div>
      <div className={`col-span-5 md:col-span-3 ${fav === 'b' ? 'text-white font-bold' : 'text-slate-300'}`}>
        {f.b}<div className="text-xs text-slate-500 font-normal">{f.B?.record} · Elo {f.B?.elo ?? '—'}</div>
      </div>
      <div className="col-span-12 md:col-span-2 flex md:justify-end gap-2 items-center">
        {pa != null && <span className="text-xs text-slate-500 font-mono">{tt('justa')} {fmtOdds(fairOdds(pa))} / {fmtOdds(fairOdds(pb))}</span>}
        <button disabled={!f.A || !f.B} onClick={() => onAnalyze(f)} className="text-xs px-3 py-1.5 rounded bg-red-700 hover:bg-red-600 disabled:opacity-40 text-white font-semibold">{tt("Analizar")}</button>
      </div>
    </div>
  );
};

const UpcomingEventsPage = () => {
  const navigate = useNavigate();
  const [only, setOnly] = useState('all');
  const events = useMemo(() => upcoming.map(e => ({ ...e, fights: e.fights.map(enrichFight) })), []);
  const shown = only === 'all' ? events : events.filter(e => e.id === only);

  return (
    <>
      <Helmet><title>{tt("Próximos eventos · TRAZOPS")}</title></Helmet>
      <div className="p-8 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-900 rounded-lg flex items-center justify-center"><CalendarDays className="w-6 h-6 text-white" /></div>
          <div>
            <h1 className="text-4xl font-bold text-white">{tt("Próximos eventos UFC")}</h1>
            <p className="text-slate-400">{tt("Carteleras anunciadas con la probabilidad del modelo y la cuota justa de cada luchador. Pulsa «Analizar» para meter la cuota de tu casa y ver si hay valor.")}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setOnly('all')} className={`px-3 py-1.5 rounded text-sm ${only === 'all' ? 'bg-red-700 text-white' : 'bg-slate-800 text-slate-300'}`}>{tt("Todos")}</button>
          {events.map(e => <button key={e.id} onClick={() => setOnly(e.id)} className={`px-3 py-1.5 rounded text-sm ${only === e.id ? 'bg-red-700 text-white' : 'bg-slate-800 text-slate-300'}`}>{e.name.split(':')[0]}</button>)}
        </div>
        {shown.map(e => (
          <div key={e.id} className="bg-slate-900/70 border border-slate-800 rounded-xl p-6">
            <div className="flex flex-wrap justify-between gap-2 mb-4">
              <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-2"><Swords className="w-5 h-5 text-red-500" />{e.name}</h2>
                <p className="text-sm text-slate-400">{fmtDate(e.date)}</p>
              </div>
              <div className="text-sm text-slate-400 flex items-center gap-1"><MapPin className="w-4 h-4" />{e.location}</div>
            </div>
            {e.fights.map((f, i) => <FightRow key={i} f={f} onAnalyze={(x) => navigate(`/ufc?a=${x.a_id}&b=${x.b_id}`)} />)}
            <p className="text-xs text-slate-600 mt-3">{tt('Cartelera según {0}. Puede cambiar antes del evento.', e.source)}</p>
          </div>
        ))}
      </div>
    </>
  );
};

export default UpcomingEventsPage;
