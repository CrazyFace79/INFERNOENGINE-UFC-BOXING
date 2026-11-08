import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Landmark } from 'lucide-react';
import { TENNIS, tennisProb, tennisRaw, blend2, search } from '@/lib/sportsModels';
import OddsPanel from '@/components/OddsPanel';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const SURF = isEN ? { Hard: 'Hard court', Clay: 'Clay', Grass: 'Grass' } : { Hard: 'Pista dura', Clay: 'Tierra batida', Grass: 'Hierba' };

const PlayerPick = ({ label, list, value, onChange }) => {
  const [q, setQ] = useState('');
  const res = search(list, q);
  return (
    <div className="space-y-1 relative">
      <label className="text-sm text-slate-300">{label}</label>
      <select value={value?.id || ''} onChange={e => onChange(list.find(p => p.id === e.target.value))} className="w-full p-2 rounded-md bg-slate-800 border border-slate-700 text-white">
        {list.slice(0, 150).map(p => <option key={p.id} value={p.id}>{p.elo_rank}. {p.name} · Elo {p.elo}{p.rank ? ` · ATP/WTA #${p.rank}` : ''}</option>)}
        {value && list.indexOf(value) >= 150 && <option value={value.id}>{value.name}</option>}
      </select>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder={tt("Buscar jugador…")} className="w-full p-1.5 rounded-md bg-slate-800/60 border border-slate-700 text-white text-sm" />
      {res.length > 0 && (
        <div className="absolute z-20 w-full rounded-md bg-slate-900 border border-slate-700 shadow-xl">
          {res.map(p => <button key={p.id} onClick={() => { onChange(p); setQ(''); }} className="block w-full text-left px-3 py-1.5 text-sm hover:bg-slate-800 text-white">{p.name} <span className="text-slate-500">· Elo {p.elo}</span></button>)}
        </div>
      )}
    </div>
  );
};

const Card = ({ p, surface }) => {
  const k = { Hard: 'elo_hard', Clay: 'elo_clay', Grass: 'elo_grass' }[surface];
  const rec = p.surf?.[surface] || [0, 0];
  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-5">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-2xl font-bold text-white">{p.name}</h3>
          <p className="text-sm text-slate-400">{tt('Ranking oficial: {0} · Elo #{1} · {2} partidos', p.rank ? `#${p.rank}` : '—', p.elo_rank, p.matches)}</p>
        </div>
        <div className="text-right"><div className="text-3xl font-black text-red-400">{p.elo}</div><div className="text-xs text-slate-500">{tt("Elo general")}</div></div>
      </div>
      <div className="grid grid-cols-3 gap-2 mt-4 text-center text-sm">
        {['Hard', 'Clay', 'Grass'].map(s => (
          <div key={s} className={`rounded p-2 ${s === surface ? 'bg-red-900/40 border border-red-700' : 'bg-slate-800/60'}`}>
            <div className="text-xs text-slate-400">{SURF[s]}</div><div className="font-bold text-white">{p[{ Hard: 'elo_hard', Clay: 'elo_clay', Grass: 'elo_grass' }[s]]}</div>
            <div className="text-[11px] text-slate-500">{p.surf?.[s]?.[0] ?? 0}{tt('V')} – {p.surf?.[s]?.[1] ?? 0}{tt('D')}</div>
          </div>
        ))}
      </div>
      <div className="mt-3 text-sm text-slate-400">{tt('Últimos 10:')} <span className="font-mono">{p.form.split('').map((c, i) => <span key={i} className={c === 'W' ? 'text-green-400' : 'text-red-400'}>{c === 'W' ? tt('V') : tt('D')}</span>)}</span> · {tt('último partido')} {p.last}</div>
      <div className="text-xs text-slate-500 mt-1">{tt('En {0}: Elo {1} · {2}V–{3}D', SURF[surface].toLowerCase(), p[k], rec[0], rec[1])}</div>
    </div>
  );
};

const TennisAnalyzer = () => {
  const [tour, setTour] = useState('atp');
  const list = TENNIS[tour].players;
  const [a, setA] = useState(list[0]);
  const [b, setB] = useState(list[1]);
  const [surface, setSurface] = useState('Hard');
  const changeTour = (t) => { setTour(t); setA(TENNIS[t].players[0]); setB(TENNIS[t].players[1]); };
  const p = useMemo(() => (a && b ? tennisProb(tour, a, b, surface) : 0.5), [tour, a, b, surface]);

  return (
    <>
      <Helmet><title>{tt("Tenis · TRAZOPS")}</title></Helmet>
      <div className="p-8 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-900 rounded-lg flex items-center justify-center"><Landmark className="w-6 h-6 text-white" /></div>
          <div>
            <h1 className="text-4xl font-bold text-white">{tt("Tenis")}</h1>
            <p className="text-slate-400">{tt('{0} · {1} jugadores activos · datos hasta el {2} · Elo general y por superficie', tour.toUpperCase(), list.length, new Date(TENNIS[tour].updated).toLocaleDateString(LOCALE))}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {['atp', 'wta'].map(t => <button key={t} onClick={() => changeTour(t)} className={`px-4 py-2 rounded font-semibold ${tour === t ? 'bg-red-700 text-white' : 'bg-slate-800 text-slate-300'}`}>{t.toUpperCase()}</button>)}
          <div className="ml-auto flex gap-2">
            {Object.entries(SURF).map(([k, v]) => <button key={k} onClick={() => setSurface(k)} className={`px-3 py-2 rounded text-sm ${surface === k ? 'bg-slate-200 text-slate-900 font-semibold' : 'bg-slate-800 text-slate-300'}`}>{v}</button>)}
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <PlayerPick label={tt("Jugador 1")} list={list} value={a} onChange={x => x && x.id !== b?.id && setA(x)} />
          <PlayerPick label={tt("Jugador 2")} list={list} value={b} onChange={x => x && x.id !== a?.id && setB(x)} />
        </div>
        {a && b && (
          <>
            <div className="grid md:grid-cols-2 gap-6"><Card p={a} surface={surface} /><Card p={b} surface={surface} /></div>
            <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6">
              <div className="flex justify-between text-lg font-bold text-white"><span>{a.name}</span><span>{b.name}</span></div>
              <div className="flex h-4 rounded overflow-hidden my-2"><div className="bg-red-600" style={{ width: `${p * 100}%` }} /><div className="bg-slate-500" style={{ width: `${(1 - p) * 100}%` }} /></div>
              <div className="flex justify-between font-mono text-2xl"><span className="text-red-400">{(p * 100).toFixed(1)} %</span><span className="text-slate-300">{((1 - p) * 100).toFixed(1)} %</span></div>
              <p className="text-xs text-slate-500 mt-2">{tt('Mitad Elo general, mitad Elo en {0}, recalibrado sobre partidos reales. Validado en 2022–2026: acierta el 64–65 %; las cuotas de Pinnacle aciertan el 68 % (el mercado del tenis es muy eficiente).', SURF[surface].toLowerCase())}</p>
            </div>
            <OddsPanel sport={`${tt('Tenis')} ${tour.toUpperCase()}`} matchLabel={`${a.name} vs ${b.name}`} selections={[{ key: 'a', label: a.name, p }, { key: 'b', label: b.name, p: 1 - p }]}
              combine={(fair) => { const pf = blend2(tennisRaw(a, b, surface), fair[0], TENNIS[tour].comb); return [pf, 1 - pf]; }}
              combineNote={tt("En tenis el Elo casi no aporta nada que Pinnacle no sepa ya: la decisión final se apoya sobre todo en la cuota sin margen. El beneficio del backtest viene de buscar la mejor cuota entre casas.")} />
          </>
        )}
      </div>
    </>
  );
};

export default TennisAnalyzer;
