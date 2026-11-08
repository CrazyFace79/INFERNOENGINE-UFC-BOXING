import React, { useMemo } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { LayoutDashboard, Database, Swords, Users, CalendarDays, Trophy } from 'lucide-react';
import meta from '@/data/meta.json';
import analytics from '@/data/ufc_analytics.json';
import upcoming from '@/data/ufc_upcoming.json';
import { allFighters } from '@/lib/ufcModel';
import { enrichFight } from '@/pages/UpcomingEventsPage';
import DisciplineBanner from '@/components/DisciplineBanner';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const Kpi = ({ icon: Icon, label, value, sub }) => (
  <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-5">
    <div className="flex items-center gap-2 text-slate-400 text-sm"><Icon className="w-4 h-4 text-red-500" />{label}</div>
    <div className="text-3xl font-black text-white mt-1">{value}</div>
    {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
  </div>
);

const DIVS = ['Heavyweight', 'Light Heavyweight', 'Middleweight', 'Welterweight', 'Lightweight', 'Featherweight', 'Bantamweight', 'Flyweight', "Women's Bantamweight", "Women's Flyweight", "Women's Strawweight"];

const Dashboard = () => {
  const active = allFighters.filter(f => f.active);
  const next = upcoming[0];
  const nextFights = useMemo(() => next.fights.slice(0, 5).map(enrichFight), [next]);
  const ranking = useMemo(() => DIVS.map(d => ({ d, top: active.filter(f => f.weight_class === d).sort((a, b) => b.elo - a.elo).slice(0, 5) })), [active]);

  return (
    <>
      <Helmet><title>{tt("Panel UFC · TRAZOPS")}</title></Helmet>
      <div className="p-8 space-y-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-900 rounded-lg flex items-center justify-center"><LayoutDashboard className="w-6 h-6 text-white" /></div>
          <div>
            <h1 className="text-4xl font-bold text-white">{tt("Panel UFC")}</h1>
            <p className="text-slate-400">{tt('Base de datos actualizada hasta el {0}', new Date(meta.last_event).toLocaleDateString(LOCALE))}</p>
          </div>
        </div>

        <DisciplineBanner />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Kpi icon={CalendarDays} label={tt("Eventos")} value={meta.events.toLocaleString(LOCALE)} sub={tt('desde {0}', new Date(meta.first_event).getFullYear())} />
          <Kpi icon={Swords} label={tt("Combates")} value={meta.fights.toLocaleString(LOCALE)} sub={tt('{0} % con estadísticas detalladas', analytics.fight_stats_coverage)} />
          <Kpi icon={Users} label={tt("Luchadores")} value={meta.fighters.toLocaleString(LOCALE)} sub={tt('{0} activos (24 meses)', meta.active_fighters)} />
          <Kpi icon={Database} label={tt("Acierto del modelo")} value={`${(meta.model_test['Elo + factores'].accuracy * 100).toFixed(1)} %`} sub={tt('{0} combates 2022–2026 no vistos · solo Elo: {1} %', meta.model_test_fights.toLocaleString(LOCALE), (meta.model_test['Elo puro'].accuracy * 100).toFixed(1))} />
        </div>

        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-white">{tt('Próximo evento:')} {next.name}</h2>
            <Link to="/upcoming-events" className="text-sm text-red-400 hover:text-red-300">{tt("Ver todos →")}</Link>
          </div>
          <p className="text-sm text-slate-400 mb-4">{new Date(next.date + 'T12:00:00').toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' })} · {next.location}</p>
          <div className="space-y-2">
            {nextFights.map((f, i) => (
              <Link key={i} to={`/ufc?a=${f.a_id}&b=${f.b_id}`} className="flex items-center gap-3 p-2 rounded hover:bg-slate-800">
                <span className={`flex-1 text-right ${f.p >= 0.5 ? 'text-white font-semibold' : 'text-slate-400'}`}>{f.a}</span>
                <span className="w-28 text-center font-mono text-sm text-red-400">{f.p != null ? `${(f.p * 100).toFixed(0)} – ${((1 - f.p) * 100).toFixed(0)}` : '—'}</span>
                <span className={`flex-1 ${f.p < 0.5 ? 'text-white font-semibold' : 'text-slate-400'}`}>{f.b}</span>
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2"><Trophy className="w-5 h-5 text-amber-400" />{tt("Ranking Elo por división (activos)")}</h2>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {ranking.map(({ d, top }) => (
              <div key={d} className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
                <h3 className="font-bold text-red-400 mb-2">{d}</h3>
                {top.map((f, i) => (
                  <Link key={f.id} to={`/ufc?a=${f.id}&b=${(top[i === 0 ? 1 : 0] || f).id}`} className="flex justify-between text-sm py-1 hover:text-white text-slate-300">
                    <span><span className="text-slate-600 w-5 inline-block">{i + 1}</span>{f.name}</span>
                    <span className="font-mono text-slate-400">{f.elo}</span>
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4">{tt("Últimos eventos en la base de datos")}</h2>
          <div className="divide-y divide-slate-800">
            {analytics.recent_events.map(e => (
              <div key={e.name} className="flex justify-between py-2 text-sm">
                <span className="text-slate-200">{e.name}</span>
                <span className="text-slate-500">{e.date} · {tt('{0} combates', e.fights)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
