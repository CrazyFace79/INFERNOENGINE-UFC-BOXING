import React, { useRef, useState } from 'react';
import { Helmet } from 'react-helmet';
import { FileDown, FileSpreadsheet, DatabaseBackup, Upload, Check } from 'lucide-react';
import { downloadFile, toCSV } from '@/lib/download';
import { loadHistory, loadSettings, saveSettings, allFighters, betProfit } from '@/lib/ufcModel';
import upcomingUfc from '@/data/ufc_upcoming.json';
import { enrichFight } from '@/pages/UpcomingEventsPage';
import football from '@/data/sports/football_upcoming.json';
import FOOT from '@/data/sports/football_teams.json';
import nba from '@/data/sports/nba.json';
import nfl from '@/data/sports/nfl.json';
import atp from '@/data/sports/tennis_atp_players.json';
import wta from '@/data/sports/tennis_wta_players.json';
import { tt } from '@/i18n/tt';

const stamp = () => new Date().toISOString().slice(0, 10);
const pct = (x) => (x == null ? '' : +(x * 100).toFixed(1));
const fair = (p) => (p > 0 ? +(1 / p).toFixed(2) : '');

const FILES = [
  {
    group: 'Tus datos', items: [
      { id: 'hist', name: 'Historial de apuestas y resultados', file: 'trazops_historial', gen: () => {
        const h = loadHistory();
        return { rows: h.length, csv: toCSV([['at', 'fecha'], ['sport', 'deporte'], ['a', 'seleccion'], ['b', 'rival'], ['odds', 'cuota'], [r => pct(r.probability), 'prob_%'], [r => pct(r.ev), 'ev_%'], ['verdict', 'veredicto'], ['stake', 'stake'], [r => (r.placed ? 'si' : 'no'), 'apostada'], ['result', 'resultado'], [r => +betProfit(r).toFixed(2), 'beneficio']], h) };
      } },
    ],
  },
  {
    group: 'UFC', items: [
      { id: 'ufc_up', name: 'Próximos combates con probabilidad del modelo', file: 'trazops_ufc_proximos', gen: () => {
        const rows = upcomingUfc.flatMap(e => e.fights.map(f => ({ ...enrichFight(f), event: e.name, date: e.date })));
        return { rows: rows.length, csv: toCSV([['date', 'fecha'], ['event', 'evento'], ['weight_class', 'division'], ['a', 'luchador_a'], ['b', 'luchador_b'], [r => pct(r.p), 'prob_a_%'], [r => pct(r.p == null ? null : 1 - r.p), 'prob_b_%'], [r => fair(r.p), 'cuota_justa_a'], [r => fair(r.p == null ? null : 1 - r.p), 'cuota_justa_b']], rows) };
      } },
      { id: 'ufc_f', name: 'Luchadores (Elo, récord y estadísticas)', file: 'trazops_ufc_luchadores', gen: () => {
        const sc = ['age', 'reach', 'stance', 'slpm', 'sapm', 'striking_accuracy', 'striking_defense', 'takedown_avg', 'takedown_accuracy', 'takedown_defense', 'sub_avg', 'win_streak', 'loss_streak'];
        return { rows: allFighters.length, csv: toCSV([['name', 'nombre'], ['weight_class', 'division'], ['record', 'record'], ['elo', 'elo'], ['division_rank', 'ranking'], ...sc.map(c => [r => r.stats?.[c], c])], allFighters) };
      } },
    ],
  },
  {
    group: 'Fútbol', items: [
      { id: 'foot_up', name: 'Próximos partidos 1X2 (21 días)', file: 'trazops_futbol_proximos', gen: () => ({ rows: football.matches.length, csv: toCSV([['date', 'fecha'], ['time', 'hora'], ['league', 'liga'], ['home', 'local'], ['away', 'visitante'], [r => pct(r.pH), 'prob_1_%'], [r => pct(r.pD), 'prob_X_%'], [r => pct(r.pA), 'prob_2_%'], [r => fair(r.pH), 'justa_1'], [r => fair(r.pD), 'justa_X'], [r => fair(r.pA), 'justa_2']], football.matches) }) },
      { id: 'foot_t', name: 'Equipos por Elo (todas las ligas)', file: 'trazops_futbol_equipos', gen: () => {
        const t = [...FOOT.teams].sort((a, b) => b.elo - a.elo);
        return { rows: t.length, csv: toCSV([['name', 'equipo'], ['league', 'liga'], ['elo', 'elo'], ['elo_rank', 'ranking'], ['form', 'ultimos_10'], ['last', 'ultimo_partido']], t) };
      } },
    ],
  },
  {
    group: 'NFL · NBA', items: [
      { id: 'nfl_up', name: 'NFL · calendario con probabilidades y moneylines', file: 'trazops_nfl_calendario', gen: () => ({ rows: nfl.upcoming.length, csv: toCSV([['week', 'semana'], ['date', 'fecha'], ['time', 'hora'], ['home_name', 'local'], ['away_name', 'visitante'], [r => pct(r.p_home), 'prob_local_%'], [r => pct(r.p_home == null ? null : 1 - r.p_home), 'prob_visitante_%'], ['ml_home', 'ml_local'], ['ml_away', 'ml_visitante'], ['spread', 'spread']], nfl.upcoming) }) },
      { id: 'nfl_t', name: 'NFL · equipos por Elo', file: 'trazops_nfl_equipos', gen: () => ({ rows: nfl.teams.length, csv: toCSV([['elo_rank', 'ranking'], ['name', 'equipo'], ['code', 'codigo'], ['elo', 'elo'], ['form', 'ultimos_10']], nfl.teams) }) },
      { id: 'nba_t', name: 'NBA · equipos por Elo', file: 'trazops_nba_equipos', gen: () => ({ rows: nba.teams.length, csv: toCSV([['elo_rank', 'ranking'], ['name', 'equipo'], ['code', 'codigo'], ['elo', 'elo'], ['form', 'ultimos_10']], nba.teams) }) },
    ],
  },
  {
    group: 'Tenis', items: [
      { id: 'atp', name: 'ATP · ranking Elo (general y por superficie)', file: 'trazops_atp_elo', gen: () => ({ rows: atp.players.length, csv: toCSV([['rank', 'ranking'], ['name', 'jugador'], ['elo', 'elo'], ['elo_hard', 'elo_dura'], ['elo_clay', 'elo_tierra'], ['elo_grass', 'elo_hierba'], ['matches', 'partidos'], ['form', 'ultimos_10'], ['last', 'ultimo_partido']], atp.players) }) },
      { id: 'wta', name: 'WTA · ranking Elo (general y por superficie)', file: 'trazops_wta_elo', gen: () => ({ rows: wta.players.length, csv: toCSV([['rank', 'ranking'], ['name', 'jugadora'], ['elo', 'elo'], ['elo_hard', 'elo_dura'], ['elo_clay', 'elo_tierra'], ['elo_grass', 'elo_hierba'], ['matches', 'partidos'], ['form', 'ultimos_10'], ['last', 'ultimo_partido']], wta.players) }) },
    ],
  },
];

const BKEYS = ['trazops_ufc_history', 'trazops_ufc_settings', 'trazops_profile', 'trazops_lang', 'trazops_odds_api_key'];

const ExportPage = () => {
  const [done, setDone] = useState({});
  const [msg, setMsg] = useState(null);
  const fileRef = useRef(null);

  const gen = (it) => {
    try {
      const { rows, csv } = it.gen();
      if (!rows) { setMsg({ ok: false, t: tt('No hay datos que exportar en «{0}».', tt(it.name)) }); return; }
      downloadFile(`${it.file}_${stamp()}.csv`, csv);
      setDone(d => ({ ...d, [it.id]: rows }));
      setMsg({ ok: true, t: tt('Descargado: {0}_{1}.csv ({2} filas). Si no lo ves, mira la carpeta Descargas o el icono de descargas del navegador.', it.file, stamp(), rows) });
    } catch (e) { setMsg({ ok: false, t: tt('No se pudo generar el fichero: {0}', e.message) }); }
  };
  const backup = () => {
    const data = {}; BKEYS.forEach(k => { try { const v = localStorage.getItem(k); if (v != null) data[k] = v; } catch { /* */ } });
    downloadFile(`trazops_copia_${stamp()}.json`, JSON.stringify({ app: 'TRAZOPS Sports Analyzer', created: new Date().toISOString(), data }, null, 2), 'application/json');
    setMsg({ ok: true, t: tt('Copia de seguridad descargada. Con ella recuperas historial y ajustes en otro navegador u ordenador.') });
  };
  const restore = (file) => {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const j = JSON.parse(r.result);
        if (!j?.data) throw new Error(tt('el fichero no es una copia de TRAZOPS'));
        Object.entries(j.data).forEach(([k, v]) => { if (BKEYS.includes(k)) localStorage.setItem(k, v); });
        setMsg({ ok: true, t: tt('Copia restaurada. Recargando…') });
        setTimeout(() => window.location.reload(), 900);
      } catch (e) { setMsg({ ok: false, t: tt('No se pudo restaurar: {0}', e.message) }); }
    };
    r.readAsText(file);
  };

  return (
    <>
      <Helmet><title>{tt('Generador de archivos · TRAZOPS')}</title></Helmet>
      <div className="p-8 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-900 rounded-lg flex items-center justify-center"><FileDown className="w-6 h-6 text-white" /></div>
          <div>
            <h1 className="text-4xl font-bold text-white">{tt('Generador de archivos')}</h1>
            <p className="text-slate-400">{tt('Descarga los datos y predicciones en CSV (se abren con Excel) y haz copias de seguridad.')}</p>
          </div>
        </div>

        {msg && <div className={`rounded-lg px-4 py-3 text-sm border ${msg.ok ? 'border-green-500/40 bg-green-500/10 text-green-300' : 'border-red-500/40 bg-red-500/10 text-red-300'}`}>{msg.t}</div>}

        <div className="grid lg:grid-cols-2 gap-4">
          {FILES.map(g => (
            <div key={g.group} className="bg-slate-900/70 border border-slate-800 rounded-xl p-5">
              <h2 className="text-lg font-bold text-white mb-3">{tt(g.group)}</h2>
              <div className="space-y-2">
                {g.items.map(it => (
                  <div key={it.id} className="flex items-center justify-between gap-3 rounded-lg bg-slate-800/50 px-3 py-2">
                    <div className="flex items-center gap-2 text-sm text-slate-200"><FileSpreadsheet className="w-4 h-4 text-red-400 shrink-0" />{tt(it.name)}</div>
                    <button onClick={() => gen(it)} className="flex items-center gap-1.5 shrink-0 text-xs px-3 py-1.5 rounded bg-red-700 hover:bg-red-600 text-white font-semibold">
                      {done[it.id] ? <Check className="w-3.5 h-3.5" /> : <FileDown className="w-3.5 h-3.5" />}{tt('Descargar CSV')}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-5">
            <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2"><DatabaseBackup className="w-5 h-5 text-red-500" />{tt('Copia de seguridad')}</h2>
            <p className="text-xs text-slate-500 mb-3">{tt('Historial, ajustes del modelo, perfil, idioma y clave de cuotas. Todo vive en este navegador: guarda una copia de vez en cuando.')}</p>
            <div className="flex flex-wrap gap-2">
              <button onClick={backup} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded bg-red-700 hover:bg-red-600 text-white font-semibold"><FileDown className="w-3.5 h-3.5" />{tt('Descargar copia (.json)')}</button>
              <button onClick={() => fileRef.current?.click()} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"><Upload className="w-3.5 h-3.5" />{tt('Restaurar copia')}</button>
              <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={e => restore(e.target.files?.[0])} />
            </div>
          </div>
        </div>
        <p className="text-xs text-slate-500">{tt('Los CSV usan punto y coma y coma decimal, el formato que Excel abre directamente.')}</p>
      </div>
    </>
  );
};

export default ExportPage;
