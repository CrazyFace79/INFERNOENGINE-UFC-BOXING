import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { Dumbbell } from 'lucide-react';
import { NBA, nbaProb, nbaRaw, blend2 } from '@/lib/sportsModels';
import OddsPanel from '@/components/OddsPanel';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const teams = NBA.teams;
const Form = ({ f }) => <span className="font-mono">{f.split('').map((c, i) => <span key={i} className={c === 'W' ? 'text-green-400' : 'text-red-400'}>{c === 'W' ? tt('V') : tt('D')}</span>)}</span>;

const NBAAnalyzer = () => {
  const [home, setHome] = useState(teams[0]);
  const [away, setAway] = useState(teams[1]);
  const [neutral, setNeutral] = useState(false);
  const p = nbaProb(home, away, neutral);
  const sel = (setter, other) => (e) => { const t = teams.find(x => x.code === e.target.value); if (t && t.code !== other.code) setter(t); };

  return (
    <>
      <Helmet><title>NBA · TRAZOPS</title></Helmet>
      <div className="p-8 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-900 rounded-lg flex items-center justify-center"><Dumbbell className="w-6 h-6 text-white" /></div>
          <div>
            <h1 className="text-4xl font-bold text-white">NBA</h1>
            <p className="text-slate-400">{tt('30 equipos · Elo sobre 76.900 partidos desde 1946 · temporada 2026-27 hasta el {0}', new Date(NBA.updated).toLocaleDateString(LOCALE))}</p>
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <label className="text-sm text-slate-300">{tt("Local")}
                <select value={home.code} onChange={sel(setHome, away)} className="mt-1 w-full p-2 rounded-md bg-slate-800 border border-slate-700 text-white">{teams.map(t => <option key={t.code} value={t.code}>{t.name}</option>)}</select>
              </label>
              <label className="text-sm text-slate-300">{tt("Visitante")}
                <select value={away.code} onChange={sel(setAway, home)} className="mt-1 w-full p-2 rounded-md bg-slate-800 border border-slate-700 text-white">{teams.map(t => <option key={t.code} value={t.code}>{t.name}</option>)}</select>
              </label>
            </div>
            <label className="text-sm text-slate-400 flex items-center gap-2"><input type="checkbox" checked={neutral} onChange={e => setNeutral(e.target.checked)} className="accent-red-600" />{tt("Campo neutral")}</label>
            <div>
              <div className="flex justify-between text-white font-bold"><span>{home.name}</span><span>{away.name}</span></div>
              <div className="flex h-4 rounded overflow-hidden my-2"><div className="bg-red-600" style={{ width: `${p * 100}%` }} /><div className="bg-slate-500" style={{ width: `${(1 - p) * 100}%` }} /></div>
              <div className="flex justify-between font-mono text-2xl"><span className="text-red-400">{(p * 100).toFixed(1)} %</span><span className="text-slate-300">{((1 - p) * 100).toFixed(1)} %</span></div>
              <p className="text-xs text-slate-500 mt-1">{tt("Incluye ventaja de jugar en casa. Validado: acierta el 65 % (las cuotas, el 67 %).")}</p>
            </div>
          </div>
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6">
            <h2 className="font-bold text-white mb-2">{tt("Ranking Elo actual")}</h2>
            <div className="grid grid-cols-2 gap-x-6 text-sm max-h-80 overflow-y-auto">
              {teams.map(t => (
                <div key={t.code} className="flex justify-between py-0.5">
                  <span className="text-slate-300"><span className="text-slate-600 inline-block w-6">{t.elo_rank}</span>{t.name}</span>
                  <span className="font-mono text-slate-400">{t.elo}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4 text-sm">
          {[home, away].map(t => (
            <div key={t.code} className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
              <div className="flex justify-between"><b className="text-white text-lg">{t.name}</b><span className="text-red-400 font-black text-xl">{t.elo}</span></div>
              <div className="text-slate-400">{tt('#{0} de 30 · Últimos 10:', t.elo_rank)} <Form f={t.form} /></div>
            </div>
          ))}
        </div>
        <OddsPanel sport="NBA" matchLabel={`${home.name} vs ${away.name}`} selections={[{ key: 'h', label: home.name, p }, { key: 'a', label: away.name, p: 1 - p }]}
          combine={(fair) => { const pf = blend2(nbaRaw(home, away, neutral), fair[0], NBA.comb); return [pf, 1 - pf]; }} />
      </div>
    </>
  );
};

export default NBAAnalyzer;
