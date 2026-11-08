import React, { useState, useRef, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { Send, Bot, User } from 'lucide-react';
import upcoming from '@/data/ufc_upcoming.json';
import { allFighters, winProbability, fairOdds, expectedValue, evLabel } from '@/lib/ufcModel';
import { ufcDivisions } from '@/mock/ufc';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

// ── Detección de luchadores en texto libre ─────────────────────────────
const norm = (s = '') => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 .,]/g, ' ');
const sorted = [...allFighters].sort((a, b) => Number(b.active) - Number(a.active) || b.elo - a.elo);
const lastNameIdx = new Map();
for (const f of sorted) {
  const parts = norm(f.name).trim().split(/\s+/);
  const last = parts[parts.length - 1];
  if (last.length >= 4 && !lastNameIdx.has(last)) lastNameIdx.set(last, f);
}
const findInText = (text) => {
  const t = ` ${norm(text)} `;
  const hits = [];
  for (const f of sorted) {
    const n = norm(f.name).trim();
    const i = t.indexOf(` ${n} `);
    if (i >= 0 && !hits.some(h => h.f.id === f.id)) hits.push({ f, i });
  }
  for (const [last, f] of lastNameIdx) {
    const i = t.indexOf(` ${last} `);
    if (i >= 0 && !hits.some(h => h.f.id === f.id || norm(h.f.name).includes(last))) hits.push({ f, i });
  }
  return hits.sort((a, b) => a.i - b.i).map(h => h.f);
};

const DIV_ALIASES = { 'light heavyweight': 'Light Heavyweight', 'semipesado': 'Light Heavyweight', 'peso pesado': 'Heavyweight', 'pesados': 'Heavyweight', 'heavyweight': 'Heavyweight', 'semipesado': 'Light Heavyweight', 'light heavyweight': 'Light Heavyweight', 'medio': 'Middleweight', 'middleweight': 'Middleweight', 'welter': 'Welterweight', 'ligero': 'Lightweight', 'lightweight': 'Lightweight', 'pluma': 'Featherweight', 'featherweight': 'Featherweight', 'gallo': 'Bantamweight', 'bantamweight': 'Bantamweight', 'mosca': 'Flyweight', 'flyweight': 'Flyweight', 'paja': "Women's Strawweight", 'strawweight': "Women's Strawweight" };

const profile = (f) => {
  const s = f.stats;
  const head = `${f.name}${f.nickname ? ` "${f.nickname}"` : ''} · ${f.weight_class}${f.division_rank ? ` (#${f.division_rank} Elo)` : ''}`;
  const last = f.recent?.[0] ? `${f.recent[0].result} vs ${f.recent[0].opponent} (${f.recent[0].method}, ${f.recent[0].date})` : '—';
  return [head,
    tt('Récord UFC {0} · Elo {1} (pico {2}) · últimos 5: {3}', f.record, f.elo, f.elo_peak, f.last_5 || '—'),
    tt('Edad {0} · alcance {1} cm · guardia {2}', s.age ?? '—', s.reach ?? '—', s.stance ?? '—'),
    tt('Golpeo: {0} golpes/min, recibe {1}/min, precisión {2} %, defensa {3} %', s.slpm ?? '—', s.sapm ?? '—', s.striking_accuracy, s.striking_defense),
    tt('Lucha: {0} derribos/15 min ({1} %), defensa de derribo {2} %, {3} intentos de sumisión/15 min', s.takedown_avg ?? '—', s.takedown_accuracy, s.takedown_defense, s.sub_avg ?? '—'),
    tt('Victorias: {0} KO · {1} sumisión · {2} decisión. Le han tumbado {3} veces y perdido {4} por KO.', s.wins_ko, s.wins_sub, s.wins_dec, s.knocked_down ?? 0, s.losses_ko ?? 0),
    tt('Último combate: {0}', last)].join('\n');
};

const matchup = (a, b, odds) => {
  const p = winProbability(a, b);
  const A = a.stats, B = b.stats;
  const edge = [];
  if ((A.slpm - A.sapm) - (B.slpm - B.sapm) > 1) edge.push(tt('{0} gana el intercambio de golpes con claridad', a.name));
  if ((B.slpm - B.sapm) - (A.slpm - A.sapm) > 1) edge.push(tt('{0} gana el intercambio de golpes con claridad', b.name));
  if (A.takedown_avg > 2 && B.takedown_defense < 65) edge.push(tt('{0} puede llevarlo al suelo (defensa de derribo rival {1} %)', a.name, B.takedown_defense));
  if (B.takedown_avg > 2 && A.takedown_defense < 65) edge.push(tt('{0} puede llevarlo al suelo (defensa de derribo rival {1} %)', b.name, A.takedown_defense));
  if ((A.knocked_down ?? 0) >= 4) edge.push(tt('ojo al mentón de {0}: le han tumbado {1} veces', a.name, A.knocked_down));
  if ((B.knocked_down ?? 0) >= 4) edge.push(tt('ojo al mentón de {0}: le han tumbado {1} veces', b.name, B.knocked_down));
  if (A.age && B.age && Math.abs(A.age - B.age) >= 6) edge.push(tt('{0} es {1} años mayor', A.age > B.age ? a.name : b.name, Math.abs(A.age - B.age)));
  let txt = [`${a.name} vs ${b.name}`,
    tt('Modelo: {0} {1} % – {2} {3} %', a.name, (p * 100).toFixed(1), b.name, ((1 - p) * 100).toFixed(1)),
    tt('Cuota justa: {0} / {1}', fairOdds(p).toFixed(2), fairOdds(1 - p).toFixed(2)),
    tt('Elo {0} vs {1} · récord {2} vs {3} · forma {4} vs {5}', a.elo, b.elo, a.record, b.record, a.last_5 || '—', b.last_5 || '—')].join('\n');
  if (edge.length) txt += '\n' + tt('Claves: {0}.', edge.join('; '));
  if (odds) {
    const ev = expectedValue(p, odds);
    txt += '\n' + tt('Con cuota {0} por {1}: EV {2} % ({3}).', odds.toFixed(2), a.name, (ev * 100).toFixed(1), tt(evLabel(ev)));
  } else txt += '\n' + tt('Dime la cuota (p. ej. "cuota 2.10") y te calculo el EV.');
  return txt;
};

const answer = (q) => {
  const t = norm(q);
  const fighters = findInText(q);
  const oddsM = t.match(/(?:cuota|odds|at)\s*(\d+[.,]\d+)/) || t.match(/@\s*(\d+[.,]\d+)/);
  const odds = oddsM ? parseFloat(oddsM[1].replace(',', '.')) : null;

  if (fighters.length >= 2) return { text: matchup(fighters[0], fighters[1], odds), link: `/ufc?a=${fighters[0].id}&b=${fighters[1].id}${odds ? `&odds=${odds}` : ''}` };
  if (fighters.length === 1) return { text: profile(fighters[0]) };
  if (/proxim|siguiente|cartelera|evento|next|upcoming|card|event/.test(t)) {
    const e = upcoming[0];
    const lines = e.fights.slice(0, 8).map(f => {
      const A = allFighters.find(x => x.id === f.a_id), B = allFighters.find(x => x.id === f.b_id);
      const p = A && B ? winProbability(A, B) : null;
      return `· ${f.a} vs ${f.b}: ${p == null ? tt('sin datos') : `${(p * 100).toFixed(0)}–${((1 - p) * 100).toFixed(0)}`}`;
    });
    return { text: `${e.name} (${e.date}, ${e.location})\n${lines.join('\n')}`, link: '/upcoming-events' };
  }
  const div = Object.entries(DIV_ALIASES).find(([k]) => t.includes(k))?.[1] || ufcDivisions.find(d => t.includes(norm(d).trim()));
  if (div || /ranking|top|mejores|best|rankings/.test(t)) {
    const d = div || 'Lightweight';
    const top = allFighters.filter(f => f.active && f.weight_class === d).sort((a, b) => b.elo - a.elo).slice(0, 10);
    return { text: `Top 10 Elo · ${d}\n${top.map((f, i) => `${i + 1}. ${f.name} (${f.elo}) ${f.record}`).join('\n')}` };
  }
  return { text: tt('No he encontrado ningún luchador en tu mensaje. Prueba:\n· "Makhachev vs Topuria cuota 1.80"\n· "Alex Pereira" (ficha completa)\n· "ranking pluma" o "top welter"\n· "próximo evento"') };
};

const SUGGESTIONS = isEN ? ['Ciryl Gane vs Josh Hokit', 'Oliveira vs Lopes odds 1.70', 'lightweight rankings', 'next event', 'Kayla Harrison']
  : ['Ciryl Gane vs Josh Hokit', 'Oliveira vs Lopes cuota 1.70', 'ranking ligero', 'próximo evento', 'Kayla Harrison'];

const JarvisPage = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([{ id: 0, sender: 'bot', text: tt("Soy el asistente de la base de datos UFC. Pregúntame por un combate (\"Pereira vs Pavlovich\"), por un luchador, por el ranking de una división o por el próximo evento.") }]);
  const [input, setInput] = useState('');
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = (text = input) => {
    if (!text.trim()) return;
    const r = answer(text);
    setMessages(m => [...m, { id: Date.now(), sender: 'user', text }, { id: Date.now() + 1, sender: 'bot', ...r }]);
    setInput('');
  };

  return (
    <>
      <Helmet><title>{tt("Asistente · TRAZOPS")}</title></Helmet>
      <div className="flex flex-col h-full p-4 md:p-8">
        <div className="mb-4">
          <h1 className="text-4xl font-bold text-white">{tt("Asistente UFC")}</h1>
          <p className="text-slate-400">{tt('Responde con los datos reales de {0} luchadores', allFighters.length)}</p>
        </div>
        <div className="flex-grow min-h-[60vh] bg-slate-900/50 border border-slate-800 rounded-lg flex flex-col overflow-hidden">
          <div className="flex-grow p-4 space-y-4 overflow-y-auto">
            {messages.map(m => (
              <div key={m.id} className={`flex items-end gap-2 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.sender === 'bot' && <div className="w-8 h-8 rounded-full bg-red-700 flex items-center justify-center shrink-0"><Bot className="w-5 h-5 text-white" /></div>}
                <div className={`max-w-xl px-4 py-3 rounded-2xl ${m.sender === 'user' ? 'bg-red-800 text-white rounded-br-none' : 'bg-slate-800 text-slate-200 rounded-bl-none'}`}>
                  <p className="text-sm whitespace-pre-line">{m.text}</p>
                  {m.link && <button onClick={() => navigate(m.link)} className="mt-2 text-xs text-red-300 hover:text-red-200 underline">{tt("Abrir en el analizador →")}</button>}
                </div>
                {m.sender === 'user' && <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center shrink-0"><User className="w-5 h-5 text-white" /></div>}
              </div>
            ))}
            <div ref={end} />
          </div>
          <div className="p-3 border-t border-slate-800 flex flex-wrap gap-2">
            {SUGGESTIONS.map(s => <button key={s} onClick={() => send(s)} className="text-xs px-3 py-1 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700">{s}</button>)}
          </div>
          <div className="p-4 border-t border-slate-800 bg-slate-900 flex gap-2">
            <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} placeholder={tt("Escribe un combate, un luchador o una división…")}
              className="flex-1 bg-slate-800 border border-slate-700 rounded-full px-4 h-12 text-white" />
            <button onClick={() => send()} className="w-12 h-12 rounded-full bg-red-700 hover:bg-red-600 flex items-center justify-center"><Send className="w-5 h-5 text-white" /></button>
          </div>
        </div>
      </div>
    </>
  );
};

export default JarvisPage;
