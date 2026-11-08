import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { HandMetal, RefreshCw, Search } from 'lucide-react';
import { fetchH2H, getOddsKey } from '@/lib/oddsApi';
import { decimalToAmerican, americanToDecimal } from '@/lib/ufcModel';
import OddsPanel from '@/components/OddsPanel';
import DisciplineBanner from '@/components/DisciplineBanner';
import { tt, LOCALE, DEFAULT_ODDS_FMT, fmtOdds } from '@/i18n/tt';

const SPORT = 'boxing_boxing';
const toFmt = (d) => (DEFAULT_ODDS_FMT === 'us' ? String(decimalToAmerican(d) > 0 ? `+${decimalToAmerican(d)}` : decimalToAmerican(d)) : d.toFixed(2));
const parseOdds = (v, fmt) => { const x = parseFloat(String(v).replace(',', '.')); if (!Number.isFinite(x)) return NaN; return fmt === 'us' ? (x ? americanToDecimal(x) : NaN) : x; };
const lbl = (n) => (n === 'Draw' ? tt('Empate') : n);

const BoxingAnalyzer = () => {
  const hasKey = !!getOddsKey();
  const [events, setEvents] = useState(null);
  const [status, setStatus] = useState(null);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(null);       // { outcomes, consensus, best, reference, label }
  const [adj, setAdj] = useState(0);          // tu ajuste en puntos para el primer púgil
  const [man, setMan] = useState({ a: '', b: '', oa: '', ob: '' });

  const load = async (force = false) => {
    setStatus({ busy: true, msg: tt('Cargando cuotas…') });
    try {
      const { events: ev, remaining, cached } = await fetchH2H(SPORT, { force });
      setEvents(ev);
      setStatus({ ok: true, msg: cached ? tt('{0} combates (datos de hace menos de 10 min, sin gastar peticiones).', ev.length) : tt('{0} combates cargados. Peticiones restantes este mes: {1}.', ev.length, remaining ?? '—') });
    } catch (e) { setStatus({ ok: false, msg: e.message }); }
  };

  const pick = (e) => {
    setAdj(0);
    setSel({ outcomes: e.outcomes, consensus: e.consensus, best: e.best, reference: e.reference, books: e.books.length, label: `${e.outcomes[0]} vs ${e.outcomes[1]}`, start: e.start });
    setTimeout(() => document.getElementById('box-analysis')?.scrollIntoView({ behavior: 'smooth' }), 50);
  };
  const manual = () => {
    const oa = parseOdds(man.oa, DEFAULT_ODDS_FMT), ob = parseOdds(man.ob, DEFAULT_ODDS_FMT);
    if (!man.a || !man.b || !(oa > 1) || !(ob > 1)) { setStatus({ ok: false, msg: tt('Escribe los dos nombres y sus cuotas.') }); return; }
    const s = 1 / oa + 1 / ob;
    setAdj(0);
    setSel({ outcomes: [man.a, man.b], consensus: [1 / oa / s, 1 / ob / s], best: [{ price: oa, book: tt('tu casa') }, { price: ob, book: tt('tu casa') }], reference: tt('tus cuotas sin margen'), books: 1, label: `${man.a} vs ${man.b}` });
    setTimeout(() => document.getElementById('box-analysis')?.scrollIntoView({ behavior: 'smooth' }), 50);
  };

  // Probabilidades finales: consenso sin margen + tu ajuste (se reparte del resto proporcionalmente)
  const probs = sel?.consensus ? (() => {
    const p0 = Math.min(0.97, Math.max(0.03, sel.consensus[0] + adj / 100));
    const rest = sel.consensus.slice(1); const rs = rest.reduce((a, x) => a + x, 0) || 1;
    return [p0, ...rest.map(x => (x / rs) * (1 - p0))];
  })() : null;

  const shown = (events || []).filter(e => !q || e.outcomes.join(' ').toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <Helmet><title>{tt("Boxeo · TRAZOPS")}</title></Helmet>
      <div className="p-8 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-900 rounded-lg flex items-center justify-center"><HandMetal className="w-6 h-6 text-white" /></div>
          <div>
            <h1 className="text-4xl font-bold text-white">{tt("Boxeo")}</h1>
            <p className="text-slate-400">{tt("Combates reales con las cuotas de todas las casas. Detecta dónde una casa paga más que el consenso del mercado.")}</p>
          </div>
        </div>

        <div className="rounded-lg border border-slate-700 bg-slate-900/60 p-4 text-sm text-slate-300">
          {tt('En boxeo no hay una base de datos pública de resultados para entrenar un modelo como el de UFC. Aquí la probabilidad sale del ')}<b>{tt('consenso del mercado sin margen')}</b>{tt(' (Pinnacle si está disponible, que es la línea más afilada; si no, la media de todas las casas). El valor aparece cuando una casa paga por encima de ese consenso. Puedes añadir tu opinión con el ajuste.')}
        </div>

        <DisciplineBanner compact />

        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            {hasKey ? (
              <>
                <button onClick={() => load(false)} disabled={status?.busy} className="flex items-center gap-2 px-4 py-2 rounded-md bg-red-700 hover:bg-red-600 text-white text-sm font-semibold disabled:opacity-50"><RefreshCw className={`w-4 h-4 ${status?.busy ? 'animate-spin' : ''}`} />{events ? tt('Actualizar') : tt('Cargar combates y cuotas')}</button>
                {events && <button onClick={() => load(true)} className="text-xs text-slate-400 underline">{tt('Forzar recarga')}</button>}
              </>
            ) : (
              <span className="text-sm text-slate-400">{tt('Para ver los combates con cuotas en vivo pon tu clave de The Odds API en')} <Link to="/api-keys" className="text-red-400 underline">API Keys</Link>{tt('. Mientras, usa el análisis manual.')}</span>
            )}
            {status && !status.busy && <span className={`text-sm ${status.ok ? 'text-green-400' : 'text-red-400'}`}>{status.msg}</span>}
          </div>

          {events && events.length > 0 && (
            <>
              <div className="relative max-w-sm"><Search className="w-4 h-4 text-slate-500 absolute left-2 top-2.5" /><input value={q} onChange={e => setQ(e.target.value)} placeholder={tt('Buscar púgil…')} className="w-full pl-8 p-2 rounded-md bg-slate-800 border border-slate-700 text-white text-sm" /></div>
              <div className="overflow-x-auto max-h-[520px]">
                <table className="w-full text-sm">
                  <thead className="text-xs text-slate-500 uppercase sticky top-0 bg-slate-900"><tr><th className="p-2 text-left">{tt('Fecha')}</th><th className="p-2 text-left">{tt('Combate')}</th><th className="p-2">{tt('Consenso')}</th><th className="p-2">{tt('Mejor cuota')}</th><th className="p-2">{tt('Valor')}</th><th className="p-2">{tt('Casas')}</th><th /></tr></thead>
                  <tbody>
                    {shown.map(e => {
                      const evs = e.consensus ? e.best.map((b, i) => (b ? e.consensus[i] * b.price - 1 : null)) : [];
                      const mx = Math.max(...evs.filter(x => x != null), -1);
                      return (
                        <tr key={e.id} className="border-t border-slate-800 align-top">
                          <td className="p-2 text-slate-400 whitespace-nowrap">{new Date(e.start).toLocaleString(LOCALE, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</td>
                          <td className="p-2">{e.outcomes.map(n => <div key={n} className={n === 'Draw' ? 'text-slate-500 text-xs' : 'text-white'}>{lbl(n)}</div>)}</td>
                          <td className="p-2 text-center font-mono text-slate-300">{e.consensus ? e.consensus.map((p, i) => <div key={i}>{(p * 100).toFixed(1)} %</div>) : '—'}</td>
                          <td className="p-2 text-center font-mono">{e.best.map((b, i) => <div key={i}>{b ? fmtOdds(b.price) : '—'} <span className="text-[10px] text-slate-500">{b?.book}</span></div>)}</td>
                          <td className="p-2 text-center font-mono">{evs.map((v, i) => <div key={i} className={v > 0.02 ? 'text-green-400 font-bold' : v > 0 ? 'text-yellow-400' : 'text-slate-500'}>{v == null ? '—' : `${v > 0 ? '+' : ''}${(v * 100).toFixed(1)} %`}</div>)}</td>
                          <td className="p-2 text-center text-slate-400">{e.books.length}</td>
                          <td className="p-2"><button onClick={() => pick(e)} className={`text-xs px-2 py-1 rounded text-white ${mx > 0.02 ? 'bg-green-700 hover:bg-green-600' : 'bg-red-700 hover:bg-red-600'}`}>{tt('Analizar')}</button></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-slate-500">{tt('Valor = lo que ganarías de media apostando a la mejor cuota si el consenso acierta. Verde: más de +2 %.')}</p>
            </>
          )}
          {events && events.length === 0 && <p className="text-sm text-slate-500">{tt('Ahora mismo no hay combates de boxeo con mercado abierto en tu región.')}</p>}
        </div>

        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6 space-y-3">
          <h2 className="text-lg font-bold text-white">{tt('Análisis manual')}</h2>
          <p className="text-xs text-slate-500">{tt('Para cualquier combate (boxeo, K-1, kickboxing…): escribe los púgiles y las cuotas de tu casa.')}</p>
          <div className="grid md:grid-cols-5 gap-2">
            <input value={man.a} onChange={e => setMan(m => ({ ...m, a: e.target.value }))} placeholder={tt('Púgil 1')} className="p-2 rounded-md bg-slate-800 border border-slate-700 text-white text-sm" />
            <input value={man.oa} onChange={e => setMan(m => ({ ...m, oa: e.target.value }))} placeholder={DEFAULT_ODDS_FMT === 'us' ? '-150' : '1.65'} className="p-2 rounded-md bg-slate-800 border border-slate-700 text-white text-sm" />
            <input value={man.b} onChange={e => setMan(m => ({ ...m, b: e.target.value }))} placeholder={tt('Púgil 2')} className="p-2 rounded-md bg-slate-800 border border-slate-700 text-white text-sm" />
            <input value={man.ob} onChange={e => setMan(m => ({ ...m, ob: e.target.value }))} placeholder={DEFAULT_ODDS_FMT === 'us' ? '+130' : '2.30'} className="p-2 rounded-md bg-slate-800 border border-slate-700 text-white text-sm" />
            <button onClick={manual} className="px-4 py-2 rounded-md bg-red-700 hover:bg-red-600 text-white text-sm font-semibold">{tt('Analizar')}</button>
          </div>
        </div>

        {sel && probs && (
          <div id="box-analysis" className="space-y-4">
            <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6 space-y-3">
              <div className="flex flex-wrap justify-between gap-2">
                <h2 className="text-2xl font-black text-white">{sel.outcomes.filter(n => n !== 'Draw').join(' vs ')}</h2>
                <span className="text-xs text-slate-500">{tt('Referencia: {0}', sel.reference)}{sel.start ? ` · ${new Date(sel.start).toLocaleString(LOCALE)}` : ''}</span>
              </div>
              <div className="grid md:grid-cols-3 gap-3">
                {sel.outcomes.map((n, i) => (
                  <div key={n} className="rounded-lg bg-slate-800/60 p-3">
                    <div className="text-sm text-slate-400">{lbl(n)}</div>
                    <div className="text-3xl font-black text-red-400">{(probs[i] * 100).toFixed(1)} %</div>
                    <div className="text-xs text-slate-500">{tt('cuota justa')} {fmtOdds(1 / probs[i])} · {tt('mejor')} {sel.best[i] ? `${fmtOdds(sel.best[i].price)} (${sel.best[i].book})` : '—'}</div>
                  </div>
                ))}
              </div>
              <div>
                <label className="text-sm text-white font-semibold">{tt('Tu opinión sobre {0}: {1} puntos', sel.outcomes[0], `${adj > 0 ? '+' : ''}${adj}`)}</label>
                <input type="range" min="-15" max="15" step="0.5" value={adj} onChange={e => setAdj(parseFloat(e.target.value))} className="w-full accent-red-600" />
                <p className="text-xs text-slate-500">{tt('0 = te fías del mercado. Muévelo solo si sabes algo que el mercado no refleja (lesión, corte de peso, cambio de rival…).')}</p>
              </div>
            </div>
            <OddsPanel sport={tt('Boxeo')} matchLabel={sel.label} title={tt('Cuotas y valor')} useEdge={false}
              selections={sel.outcomes.map((n, i) => ({ key: String(i), label: lbl(n), p: probs[i] }))}
              initialOdds={Object.fromEntries(sel.best.map((b, i) => [String(i), b ? toFmt(b.price) : '']))} />
          </div>
        )}
      </div>
    </>
  );
};

export default BoxingAnalyzer;
