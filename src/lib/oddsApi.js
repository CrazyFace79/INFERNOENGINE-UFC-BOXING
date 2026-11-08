// Cuotas en vivo de UFC/MMA vía The Odds API (https://the-odds-api.com, plan gratuito 500 peticiones/mes)
import { findFighter } from '@/lib/ufcModel';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const KKEY = 'trazops_odds_api_key';
export const getOddsKey = () => { try { return localStorage.getItem(KKEY) || ''; } catch { return ''; } };
export const setOddsKey = (k) => { try { k ? localStorage.setItem(KKEY, k.trim()) : localStorage.removeItem(KKEY); } catch { /* */ } };

const URL_ = (key, regions) => `https://api.the-odds-api.com/v4/sports/mma_mixed_martial_arts/odds/?apiKey=${encodeURIComponent(key)}&regions=${regions}&markets=h2h&oddsFormat=decimal`;

// Devuelve [{ a, b, a_id, b_id, start, best: {a: {price, book}, b: {...}}, books: n }]
export const fetchMmaOdds = async (key = getOddsKey(), regions = isEN ? 'us,us2' : 'eu,uk') => {
  if (!key) throw new Error(tt("Falta la API key de The Odds API (menú API Keys)."));
  const r = await fetch(URL_(key, regions));
  if (r.status === 401) throw new Error(tt("API key no válida."));
  if (r.status === 429) throw new Error(tt("Has gastado las peticiones del mes de tu plan."));
  if (!r.ok) throw new Error(tt('Error {0} al pedir las cuotas.', r.status));
  const remaining = r.headers.get('x-requests-remaining');
  const data = await r.json();
  const fights = data.map(ev => {
    const best = {};
    for (const bk of ev.bookmakers || []) {
      const m = (bk.markets || []).find(x => x.key === 'h2h');
      for (const o of m?.outcomes || []) {
        const side = o.name === ev.home_team ? 'a' : o.name === ev.away_team ? 'b' : null;
        if (side && (!best[side] || o.price > best[side].price)) best[side] = { price: o.price, book: bk.title };
      }
    }
    const A = findFighter(ev.home_team), B = findFighter(ev.away_team);
    return { a: ev.home_team, b: ev.away_team, a_id: A?.id, b_id: B?.id, start: ev.commence_time, best, books: (ev.bookmakers || []).length };
  });
  return { fights, remaining };
};

// Busca las cuotas de un combate concreto (en cualquier orden de luchadores)
export const oddsFor = (list, aId, bId) => {
  for (const f of list || []) {
    if (f.a_id === aId && f.b_id === bId) return { a: f.best.a, b: f.best.b };
    if (f.a_id === bId && f.b_id === aId) return { a: f.best.b, b: f.best.a };
  }
  return null;
};

// ── Cualquier deporte (boxeo, etc.): cuotas de todas las casas, consenso sin margen y mejor precio ──
// Referencia: si está Pinnacle (la casa más afilada) se usa su línea sin margen; si no, la media de todas.
const SHARP = ['Pinnacle', 'Betfair', 'Matchbook', 'Circa Sports', 'BetOnline.ag'];
const cacheKey = (sport, regions) => `trazops_odds_${sport}_${regions}`;

export const fetchH2H = async (sport, { key = getOddsKey(), regions = isEN ? 'us,us2' : 'eu,uk', force = false } = {}) => {
  if (!key) throw new Error(tt("Falta la API key de The Odds API (menú API Keys)."));
  const ck = cacheKey(sport, regions);
  if (!force) {
    try { const c = JSON.parse(sessionStorage.getItem(ck)); if (c && Date.now() - c.t < 10 * 60 * 1000) return { ...c.v, cached: true }; } catch { /* */ }
  }
  const r = await fetch(`https://api.the-odds-api.com/v4/sports/${sport}/odds/?apiKey=${encodeURIComponent(key)}&regions=${regions}&markets=h2h&oddsFormat=decimal`);
  if (r.status === 401) throw new Error(tt("API key no válida."));
  if (r.status === 429) throw new Error(tt("Has gastado las peticiones del mes de tu plan."));
  if (r.status === 404) throw new Error(tt("No hay mercado abierto para este deporte ahora mismo."));
  if (!r.ok) throw new Error(tt('Error {0} al pedir las cuotas.', r.status));
  const remaining = r.headers.get('x-requests-remaining');
  const data = await r.json();
  const events = data.map(ev => {
    const names = [ev.home_team, ev.away_team];
    const books = [];
    for (const bk of ev.bookmakers || []) {
      const m = (bk.markets || []).find(x => x.key === 'h2h');
      if (!m) continue;
      const prices = {};
      for (const o of m.outcomes || []) { prices[o.name] = o.price; if (!names.includes(o.name)) names.push(o.name); }
      books.push({ book: bk.title, prices });
    }
    const outs = names.filter(n => books.some(b => b.prices[n] > 1));
    const fairOf = (b) => {
      if (!outs.every(n => b.prices[n] > 1)) return null;
      const inv = outs.map(n => 1 / b.prices[n]); const s = inv.reduce((a, x) => a + x, 0);
      return { p: inv.map(x => x / s), margin: s - 1 };
    };
    const fairs = books.map(b => ({ b, f: fairOf(b) })).filter(x => x.f);
    const sharp = fairs.find(x => SHARP.includes(x.b.book));
    const cons = sharp ? sharp.f.p : fairs.length ? outs.map((_, i) => fairs.reduce((a, x) => a + x.f.p[i], 0) / fairs.length) : null;
    const best = outs.map(n => books.reduce((bst, b) => (b.prices[n] > (bst?.price || 0) ? { price: b.prices[n], book: b.book } : bst), null));
    const avgMargin = fairs.length ? fairs.reduce((a, x) => a + x.f.margin, 0) / fairs.length : null;
    return { id: ev.id, start: ev.commence_time, outcomes: outs, books, consensus: cons, reference: sharp ? sharp.b.book : (fairs.length ? tt('media de {0} casas', fairs.length) : null), best, avgMargin };
  }).sort((a, b) => new Date(a.start) - new Date(b.start));
  const v = { events, remaining };
  try { sessionStorage.setItem(ck, JSON.stringify({ t: Date.now(), v })); } catch { /* */ }
  return v;
};
