// TRAZOPS · Traducción de la interfaz. Inglés por defecto (lanzamiento en EE. UU.), español opcional.
// Los textos se escriben en español en el código; EN tiene su traducción. tt('Texto {0}', x) admite huecos {0}, {1}…
import EN from '@/i18n/en_dict.json';

const KEY = 'trazops_lang';
const read = () => { try { return localStorage.getItem(KEY) || 'en'; } catch { return 'en'; } };
export const LANG = read() === 'es' ? 'es' : 'en';
export const isEN = LANG === 'en';
export const LOCALE = isEN ? 'en-US' : 'es-ES';

export const setLang = (l) => {
  try { localStorage.setItem(KEY, l); localStorage.setItem('i18nextLng', l); } catch { /* */ }
  window.location.reload();
};

export const tt = (es, ...args) => {
  let s = isEN ? (EN[es] ?? es) : es;
  args.forEach((a, i) => { s = s.split(`{${i}}`).join(a); });
  return s;
};

// Dinero y números según el mercado
export const CUR = isEN ? '$' : '€';
export const money = (x, d = 2) => {
  const n = Number(x || 0).toLocaleString(LOCALE, { minimumFractionDigits: d, maximumFractionDigits: d });
  return isEN ? `$${n}` : `${n} €`;
};
export const num = (x, d = 0) => Number(x || 0).toLocaleString(LOCALE, { minimumFractionDigits: d, maximumFractionDigits: d });
export const date = (d, opts) => new Date(String(d).length === 10 ? `${d}T12:00:00` : d).toLocaleDateString(LOCALE, opts);
// Formato de cuota por defecto: americana en EE. UU., decimal en España
export const DEFAULT_ODDS_FMT = isEN ? 'us' : 'dec';
// Mostrar una cuota decimal en el formato del mercado (americana en EE. UU.)
export const fmtOdds = (dec) => {
  if (!(dec > 1) || !Number.isFinite(dec)) return '—';
  if (!isEN) return dec.toFixed(2);
  return dec >= 2 ? `+${Math.round((dec - 1) * 100)}` : `${Math.round(-100 / (dec - 1))}`;
};
