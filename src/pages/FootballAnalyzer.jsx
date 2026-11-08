import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Trophy, CalendarDays } from 'lucide-react';
import { FOOTBALL, footballProbs, footballComb, search } from '@/lib/sportsModels';
import upcoming from '@/data/sports/football_upcoming.json';
import OddsPanel from '@/components/OddsPanel';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT, fmtOdds } from '@/i18n/tt';

const teams = FOOTBALL.teams;
const leagueList = Object.entries(FOOTBALL.leagues).filter(([code]) => teams.some(t => t.division === code));
const findTeam = (div, name) => teams.find(t => t.division === div && t.name === name) || teams.find(t => t.name === name);

const TeamPick = ({ label, list, value, onChange }) => {
  const [q, setQ] = useState('');
  const res = search(teams, q);
  return (
    <div className="space-y-1 relative">
      <label className="text-sm text-slate-300">{label}</label>
      <select value={value?.id || ''} onChange={e => onChange(teams.find(t => t.id === e.target.value))} className="w-full p-2 rounded-md bg-slate-800 border border-slate-700 text-white">
        {(list.includes(value) ? list : [value, ...list]).filter(Boolean).map(t => <option key={t.id} value={t.id}>{t.name} · Elo {t.elo}</option>)}
      </select>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder={tt("Buscar en cualquier liga…")} className="w-full p-1.5 rounded-md bg-slate-800/60 border border-slate-700 text-white text-sm" />
      {res.length > 0 && (
        <div className="absolute z-20 w-full rounded-md bg-slate-900 border border-slate-700 shadow-xl">
          {res.map(t => <button key={t.id} onClick={() => { onChange(t); setQ(''); }} className="block w-full text-left px-3 py-1.5 text-sm hover:bg-slate-800 text-white">{t.name} <span className="text-slate-500">· {tt(t.league)}</span></button>)}
        </div>
      )}
    </div>
  );
};

const Form = ({ f }) => <span className="font-mono">{f.split('').map((c, i) => <span key={i} className={c === 'W' ? 'text-green-400' : c === 'D' ? 'text-slate-400' : 'text-red-400'}>{c === 'W' ? tt('V') : c === 'D' ? tt('E') : tt('D')}</span>)}</span>;

const FootballAnalyzer = () => {
  const DEF_LEAGUE = isEN ? 'E0' : 'SP1';
  const [league, setLeague] = useState(DEF_LEAGUE);
  const inLeague = useMemo(() => teams.filter(t => t.division === league).sort((a, b) => b.elo - a.elo), [league]);
  const [home, setHome] = useState(() => teams.filter(t => t.division === (isEN ? 'E0' : 'SP1')).sort((a, b) => b.elo - a.elo)[0]);
  const [away, setAway] = useState(() => teams.filter(t => t.division === (isEN ? 'E0' : 'SP1')).sort((a, b) => b.elo - a.elo)[1]);
  const [neutral, setNeutral] = useState(false);
  const [upLeague, setUpLeague] = useState('ALL');
  const changeLeague = (l) => { setLeague(l); const t = teams.filter(x => x.division === l).sort((a, b) => b.elo - a.elo); if (t[1]) { setHome(t[0]); setAway(t[1]); } };
  const P = home && away ? footballProbs(home.elo, away.elo, neutral) : null;
  const up = upcoming.matches.filter(m => upLeague === 'ALL' || m.division === upLeague);
  const pick = (m) => {
    const h = findTeam(m.division, m.home), a = findTeam(m.division, m.away);
    if (h && a) { setLeague(m.division); setHome(h); setAway(a); setNeutral(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  };

  return (
    <>
      <Helmet><title>{tt("Fútbol · TRAZOPS")}</title></Helmet>
      <div className="p-8 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-900 rounded-lg flex items-center justify-center"><Trophy className="w-6 h-6 text-white" /></div>
          <div>
            <h1 className="text-4xl font-bold text-white">{tt("Fútbol")}</h1>
            <p className="text-slate-400">{tt('{0} ligas · {1} equipos · resultados hasta el {2} · modelo 1X2 sobre 238.000 partidos', leagueList.length, teams.length, new Date(FOOTBALL.updated).toLocaleDateString(LOCALE))}</p>
          </div>
        </div>

        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-sm text-slate-300">{tt("Liga")}</label>
              <select value={league} onChange={e => changeLeague(e.target.value)} className="w-full p-2 rounded-md bg-slate-800 border border-slate-700 text-white">
                {leagueList.map(([c, n]) => <option key={c} value={c}>{tt(n)}</option>)}
              </select>
            </div>
            <TeamPick label={tt("Local")} list={inLeague} value={home} onChange={t => t && t.id !== away?.id && setHome(t)} />
            <TeamPick label={tt("Visitante")} list={inLeague} value={away} onChange={t => t && t.id !== home?.id && setAway(t)} />
          </div>
          <label className="text-sm text-slate-400 flex items-center gap-2"><input type="checkbox" checked={neutral} onChange={e => setNeutral(e.target.checked)} className="accent-red-600" />{tt("Campo neutral (finales, torneos)")}</label>
        </div>

        {P && (
          <>
            <div className="grid md:grid-cols-3 gap-4">
              {[[tt('Victoria local'), home.name, P.H], [tt('Empate'), '', P.D], [tt('Victoria visitante'), away.name, P.A]].map(([k, n, v]) => (
                <div key={k} className="bg-slate-900/70 border border-slate-800 rounded-xl p-5 text-center">
                  <div className="text-sm text-slate-400">{k}</div><div className="text-white font-semibold">{n}</div>
                  <div className="text-4xl font-black text-red-400 mt-1">{(v * 100).toFixed(1)} %</div>
                  <div className="text-xs text-slate-500">{tt('cuota justa')} {fmtOdds(1 / v)}</div>
                </div>
              ))}
            </div>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              {[home, away].map(t => (
                <div key={t.id} className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
                  <div className="flex justify-between"><b className="text-white text-lg">{t.name}</b><span className="text-red-400 font-black text-xl">{t.elo}</span></div>
                  <div className="text-slate-400">{tt(t.league)} · {tt('#{0} de {1} por Elo · {2} partidos en la base', t.elo_rank, teams.length, t.matches)}</div>
                  <div className="text-slate-400 mt-1">{tt('Últimos 10:')} <Form f={t.form} /> · {tt('último partido')} {t.last}</div>
                </div>
              ))}
            </div>
            <OddsPanel sport={tt("Fútbol")} matchLabel={`${home.name} vs ${away.name}`} title={tt("Cuotas 1X2 y valor")}
              selections={[{ key: 'H', label: `1 · ${home.name}`, p: P.H }, { key: 'D', label: tt('X · Empate'), p: P.D }, { key: 'A', label: `2 · ${away.name}`, p: P.A }]}
              combine={(fair) => footballComb(home.elo, away.elo, fair, neutral)} />
          </>
        )}

        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-3">
            <h2 className="text-xl font-bold text-white flex items-center gap-2"><CalendarDays className="w-5 h-5 text-red-500" />{tt("Próximos partidos (21 días)")}</h2>
            <select value={upLeague} onChange={e => setUpLeague(e.target.value)} className="p-1.5 rounded bg-slate-800 border border-slate-700 text-white text-sm">
              <option value="ALL">{tt('Todas las ligas ({0})', upcoming.matches.length)}</option>
              {leagueList.filter(([c]) => upcoming.matches.some(m => m.division === c)).map(([c, n]) => <option key={c} value={c}>{tt(n)} ({upcoming.matches.filter(m => m.division === c).length})</option>)}
            </select>
          </div>
          {up.length === 0 ? <p className="text-slate-500 text-sm">{tt("No hay partidos en el calendario cargado.")}</p> : (
            <div className="overflow-x-auto max-h-[600px]">
              <table className="w-full text-sm">
                <thead className="text-xs text-slate-500 uppercase sticky top-0 bg-slate-900"><tr><th className="p-2 text-left">{tt("Fecha")}</th><th className="p-2 text-left">{tt("Liga")}</th><th className="p-2 text-right">{tt("Local")}</th><th className="p-2">1</th><th className="p-2">X</th><th className="p-2">2</th><th className="p-2 text-left">{tt("Visitante")}</th><th /></tr></thead>
                <tbody>
                  {up.slice(0, 400).map((m, i) => {
                    const mx = Math.max(m.pH, m.pD, m.pA);
                    const c = (v) => `p-2 text-center font-mono ${v === mx ? 'text-white font-bold' : 'text-slate-400'}`;
                    return (
                      <tr key={i} className="border-t border-slate-800">
                        <td className="p-2 text-slate-400 whitespace-nowrap">{m.date.slice(5)} {m.time}</td>
                        <td className="p-2 text-slate-500 text-xs">{tt(m.league)}</td>
                        <td className="p-2 text-right text-slate-200">{m.home}</td>
                        <td className={c(m.pH)}>{(m.pH * 100).toFixed(0)}</td><td className={c(m.pD)}>{(m.pD * 100).toFixed(0)}</td><td className={c(m.pA)}>{(m.pA * 100).toFixed(0)}</td>
                        <td className="p-2 text-slate-200">{m.away}{!m.known && <span className="text-[10px] text-yellow-500 ml-1" title={tt("Equipo sin historial suficiente")}>*</span>}</td>
                        <td className="p-2"><button onClick={() => pick(m)} className="text-xs px-2 py-1 rounded bg-red-700 hover:bg-red-600 text-white">{tt("Analizar")}</button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <p className="text-xs text-slate-500 mt-2">{tt("Probabilidades del modelo en %. * equipo recién llegado a la liga, con poco historial.")}</p>
        </div>
      </div>
    </>
  );
};

export default FootballAnalyzer;
