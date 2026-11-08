// TRAZOPS · Modelos de todos los deportes (los coeficientes salen de los scripts de /sportsdb)
import atp from '@/data/sports/tennis_atp_players.json';
import wta from '@/data/sports/tennis_wta_players.json';
import football from '@/data/sports/football_teams.json';
import nba from '@/data/sports/nba.json';
import nfl from '@/data/sports/nfl.json';

const logit = (p) => Math.log(Math.max(1e-6, p) / Math.max(1e-6, 1 - p));
const sigmoid = (z) => 1 / (1 + Math.exp(-z));
const eloP = (a, b, hfa = 0) => 1 / (1 + Math.pow(10, (b - a - hfa) / 400));
const norm = (s = '') => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export const search = (list, q, limit = 8, key = 'name') => {
  const s = norm(q.trim());
  if (s.length < 2) return [];
  return list.filter(x => norm(x[key]).includes(s)).slice(0, limit);
};

// ── Tenis ─────────────────────────────────────────────────────────────
export const TENNIS = { atp, wta };
export const tennisRaw = (a, b, surface = 'Hard') => {
  const k = { Hard: 'elo_hard', Clay: 'elo_clay', Grass: 'elo_grass' }[surface] || 'elo_hard';
  return 0.5 * eloP(a.elo, b.elo) + 0.5 * eloP(a[k], b[k]);
};
export const tennisProb = (tour, a, b, surface = 'Hard') => sigmoid(TENNIS[tour].elo_scale * logit(tennisRaw(a, b, surface)));

// ── Fútbol (1X2) ──────────────────────────────────────────────────────
export const FOOTBALL = football;
export const footballComb = (eloH, eloA, fair, neutral = false) => {
  const d = (eloH - eloA + (neutral ? 0 : football.hfa)) / 400;
  const x = [d, Math.abs(d), Math.log(fair[0] / fair[2]), logit(fair[1])];
  const { coef, intercept } = football.model_comb;
  const z = coef.map((c, i) => c.reduce((acc, w, j) => acc + w * x[j], 0) + intercept[i]);
  const m = Math.max(...z), e = z.map(v => Math.exp(v - m)), s = e.reduce((p, q) => p + q, 0);
  return e.map(v => v / s);
};
export const footballProbs = (eloH, eloA, neutral = false) => {
  const d = (eloH - eloA + (neutral ? 0 : football.hfa)) / 400;
  const x = [d, Math.abs(d)];
  const { coef, intercept } = football.model;
  const z = coef.map((c, i) => c[0] * x[0] + c[1] * x[1] + intercept[i]);
  const m = Math.max(...z), e = z.map(v => Math.exp(v - m)), s = e.reduce((p, q) => p + q, 0);
  return { H: e[0] / s, D: e[1] / s, A: e[2] / s };
};

// ── NBA / NFL ─────────────────────────────────────────────────────────
export const NBA = nba;
export const NFL = nfl;
export const nbaRaw = (home, away, neutral = false) => eloP(home.elo, away.elo, neutral ? 0 : nba.hfa);
export const nflRaw = (home, away, neutral = false) => eloP(home.elo, away.elo, neutral ? 0 : nfl.hfa);
// Combinación modelo + mercado (binaria): la estrategia que mejor ha funcionado en el backtest
export const blend2 = (pModelRaw, pMarket, comb) => (comb ? sigmoid(comb.w_model * logit(pModelRaw) + comb.w_market * logit(pMarket) + (comb.b || 0)) : pModelRaw);
export const nbaProb = (home, away, neutral = false) => sigmoid(nba.calib[0] * logit(eloP(home.elo, away.elo, neutral ? 0 : nba.hfa)) + nba.calib[1]);
export const nflProb = (home, away, neutral = false) => sigmoid(nfl.calib[0] * logit(eloP(home.elo, away.elo, neutral ? 0 : nfl.hfa)) + nfl.calib[1]);

export const americanToDecimal = (o) => (o > 0 ? 1 + o / 100 : 1 + 100 / Math.abs(o));
