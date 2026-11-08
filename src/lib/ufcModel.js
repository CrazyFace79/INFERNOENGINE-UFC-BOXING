// TRAZOPS · Motor UFC compartido (probabilidad Elo, EV, Kelly, ajustes y almacenamiento local)
import fighters from '@/data/ufc_fighters.json';
import factorModel from '@/data/factor_weights.json';

const norm = (n = '') => n.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z ]/g, '').trim();
const byId = new Map(fighters.map(f => [f.id, f]));
const byName = new Map(fighters.map(f => [norm(f.name), f]));

export const allFighters = fighters;
export const getFighter = (id) => byId.get(id);
export const findFighter = (name) => byName.get(norm(name));
export const searchFighters = (q, limit = 8) => {
  const s = norm(q);
  if (s.length < 2) return [];
  return fighters.filter(f => norm(f.name).includes(s) || norm(f.nickname || '').includes(s)).slice(0, limit);
};

// ── Ajustes del usuario ────────────────────────────────────────────────
export const DEFAULT_SETTINGS = { bankroll: 1000, kellyFraction: 0.1, minEv: 0.05, maxRisk: 6, ageAdj: true, reachAdj: true, useFactors: true, minEdge: 5, maxBetsDay: 5, maxDayStakePct: 10, stopLossPct: 5 };
const SKEY = 'trazops_ufc_settings';
export const loadSettings = () => {
  try { return { ...DEFAULT_SETTINGS, ...(JSON.parse(localStorage.getItem(SKEY)) || {}) }; } catch { return { ...DEFAULT_SETTINGS }; }
};
export const saveSettings = (s) => { try { localStorage.setItem(SKEY, JSON.stringify(s)); } catch { /* sin almacenamiento */ } };

// ── Modelo ─────────────────────────────────────────────────────────────
// Regresión logística sobre el histórico UFC: Elo + factores de combate.
// Pesos calibrados con backtest_factors.py (entrena 2005–2021, valida 2022–2026).
export const W = factorModel.weights;
export const MODEL_REPORT = factorModel.report;
export const FACTOR_DEFS = factorModel.definitions;
// Corte de peso: no hay datos históricos para calibrarlo → peso prudente fijo (≈0,8 p.p. por punto)
const W_WEIGHT_CUT = 0.032;

export const STYLES = ['Brawler', 'CounterStriker', 'Wrestler', 'SubmissionSpecialist', 'KOArtist', 'Unknown'];
export const CHINS = ['Iron', 'Average', 'Compromised'];
export const MOMENTUMS = ['WinStreak', 'ComingOffKO', 'ComingOffLoss', 'Neutral'];
export const LABELS = {
  Brawler: 'Fajador', CounterStriker: 'Contragolpeador', Wrestler: 'Luchador (wrestler)', SubmissionSpecialist: 'Especialista en sumisión', KOArtist: 'Noqueador', Unknown: 'Sin datos',
  Iron: 'De hierro', Average: 'Normal', Compromised: 'Castigado',
  WinStreak: 'Racha de victorias', ComingOffKO: 'Viene de perder por KO', ComingOffLoss: 'Viene de perder', Neutral: 'Neutral',
};

// Factores de un luchador: los detectados en la base de datos + lo que el usuario cambie a mano
export const fighterFactors = (f, ov = {}) => {
  const d = f?.factors || {};
  return {
    style: ov.style ?? d.style ?? 'Unknown',
    chin: ov.chin ?? d.chin ?? 'Average',
    momentum: ov.momentum ?? d.momentum ?? 'Neutral',
    gasTank: ov.gasTank ?? d.gas_tank ?? 5,
    weightCut: ov.weightCut ?? 5,
  };
};

// Devuelve { p, breakdown: [{key, label, value (log-odds), pp}] } desde el punto de vista de A
export const fightModel = (a, b, settings = loadSettings(), ovA = {}, ovB = {}) => {
  if (!a || !b) return { p: 0.5, breakdown: [] };
  const A = fighterFactors(a, ovA), B = fighterFactors(b, ovB);
  const striker = (x) => x === 'CounterStriker' || x === 'KOArtist';
  const x = {
    elo: ((a.elo ?? 1500) - (b.elo ?? 1500)) / 400 * Math.LN10,
  };
  if (settings.useFactors !== false) {
    x.ko_vs_chin = (A.style === 'KOArtist' && B.chin === 'Compromised') - (B.style === 'KOArtist' && A.chin === 'Compromised');
    x.chin_compromised = (B.chin === 'Compromised') - (A.chin === 'Compromised');
    x.chin_iron = (A.chin === 'Iron') - (B.chin === 'Iron');
    x.wrestler_vs_brawler = (A.style === 'Wrestler' && B.style === 'Brawler') - (B.style === 'Wrestler' && A.style === 'Brawler');
    x.wrestler_vs_striker = (A.style === 'Wrestler' && striker(B.style)) - (B.style === 'Wrestler' && striker(A.style));
    x.win_streak = (A.momentum === 'WinStreak') - (B.momentum === 'WinStreak');
    x.coming_off_ko = (A.momentum === 'ComingOffKO') - (B.momentum === 'ComingOffKO');
    x.coming_off_loss = (A.momentum === 'ComingOffLoss') - (B.momentum === 'ComingOffLoss');
    x.gas_tank = (A.gasTank - B.gasTank) / 5;
    x.debut = ((a.stats?.ufc_fights ?? 1) === 0) - ((b.stats?.ufc_fights ?? 1) === 0);
  }
  const ageA = a.stats?.age, ageB = b.stats?.age;
  if (settings.ageAdj && ageA && ageB) { x.age = (ageA - ageB) / 10; x.age_over_35 = (ageA > 35) - (ageB > 35); }
  const rA = a.stats?.reach, rB = b.stats?.reach;
  if (settings.reachAdj && rA && rB) x.reach = (rA - rB) / 10;

  const NAMES = {
    elo: 'Elo (nivel histórico)', ko_vs_chin: 'Noqueador contra mentón castigado', chin_compromised: 'Mentón castigado', chin_iron: 'Mentón de hierro',
    wrestler_vs_brawler: 'Wrestler contra fajador', wrestler_vs_striker: 'Wrestler contra striker', win_streak: 'Racha de victorias',
    coming_off_ko: 'Viene de perder por KO', coming_off_loss: 'Viene de perder', gas_tank: 'Cardio', debut: 'Debutante en UFC',
    age: 'Edad', age_over_35: 'Mayor de 35', reach: 'Alcance', weight_cut: 'Corte de peso (manual, sin validar)',
  };
  const breakdown = [];
  let z = 0;
  for (const [k, v] of Object.entries(x)) {
    const c = (W[k] ?? 0) * v;
    z += c;
    if (Math.abs(c) > 1e-6) breakdown.push({ key: k, label: NAMES[k] || k, value: c });
  }
  if (settings.useFactors !== false && (A.weightCut !== 5 || B.weightCut !== 5)) {
    const c = -W_WEIGHT_CUT * (A.weightCut - B.weightCut);
    z += c;
    if (Math.abs(c) > 1e-6) breakdown.push({ key: 'weight_cut', label: NAMES.weight_cut, value: c });
  }
  const p = Math.min(0.97, Math.max(0.03, 1 / (1 + Math.exp(-z))));
  // aportación aproximada en puntos porcentuales (sobre un 50–50)
  for (const r of breakdown) r.pp = 100 * (1 / (1 + Math.exp(-r.value)) - 0.5);
  breakdown.sort((m, n) => Math.abs(n.value) - Math.abs(m.value));
  return { p, breakdown, A, B };
};

export const winProbability = (a, b, settings = loadSettings()) => fightModel(a, b, settings).p;

export const fairOdds = (p) => (p > 0 ? 1 / p : null);
export const expectedValue = (p, odds) => (odds > 1 ? p * (odds - 1) - (1 - p) : null);
export const kellyStake = (p, odds, bankroll, fraction) => {
  if (!(odds > 1)) return { stake: 0, pct: 0 };
  const b = odds - 1, k = (b * p - (1 - p)) / b;
  if (k <= 0) return { stake: 0, pct: 0 };
  return { stake: bankroll * k * fraction, pct: k * fraction * 100 };
};
export const noVig = (oa, ob) => {
  if (!(oa > 1) || !(ob > 1)) return null;
  const a = 1 / oa, b = 1 / ob;
  return { a: a / (a + b), b: b / (a + b), margin: a + b - 1 };
};
export const americanToDecimal = (o) => (o > 0 ? 1 + o / 100 : 1 + 100 / Math.abs(o));

export const evLabel = (ev) => (ev == null ? '—' : ev > 0.12 ? 'PREMIUM' : ev > 0.05 ? 'BUENA' : ev > 0 ? 'ARRIESGADA' : 'NEGATIVA');

// ── Historial de predicciones (local) ──────────────────────────────────
const HKEY = 'trazops_ufc_history';
const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
export const loadHistory = () => {
  try { return (JSON.parse(localStorage.getItem(HKEY)) || []).map((r, i) => (r.id ? r : { ...r, id: `${r.at}-${i}` })); } catch { return []; }
};
const writeHistory = (h) => { try { localStorage.setItem(HKEY, JSON.stringify(h.slice(0, 1000))); } catch { /* */ } };
export const addHistory = (entry) => {
  const h = loadHistory(); h.unshift({ ...entry, id: uid(), at: new Date().toISOString() }); writeHistory(h);
};
// result: 'won' | 'lost' | 'void' | undefined (pendiente)
export const updateHistory = (id, patch) => {
  const h = loadHistory().map(r => (r.id === id ? { ...r, ...patch } : r)); writeHistory(h); return h;
};

// Beneficio de una apuesta liquidada
export const betProfit = (r) => (r.result === 'won' ? (r.stake || 0) * (r.odds - 1) : r.result === 'lost' ? -(r.stake || 0) : 0);

// ── Track record: resultados reales de tus apuestas ─────────────────────
export const trackRecord = (rows) => {
  const bets = rows.filter(r => (r.stake || 0) > 0);
  const settled = bets.filter(r => r.result === 'won' || r.result === 'lost');
  const won = settled.filter(r => r.result === 'won').length;
  const staked = settled.reduce((a, r) => a + r.stake, 0);
  const profit = settled.reduce((a, r) => a + betProfit(r), 0);
  const expected = settled.reduce((a, r) => a + (r.ev || 0) * r.stake, 0);
  const expHits = settled.reduce((a, r) => a + (r.probability || 0), 0);
  const bySport = {};
  settled.forEach(r => {
    const k = r.sport || '—'; const o = bySport[k] || (bySport[k] = { sport: k, n: 0, won: 0, staked: 0, profit: 0 });
    o.n++; if (r.result === 'won') o.won++; o.staked += r.stake; o.profit += betProfit(r);
  });
  let run = 0, peak = 0, maxDD = 0;
  const curve = [{ at: null, pl: 0 }, ...[...settled].reverse().map(r => { run += betProfit(r); peak = Math.max(peak, run); maxDD = Math.max(maxDD, peak - run); return { at: r.at, pl: +run.toFixed(2) }; })];
  return {
    bets: bets.length, pending: bets.filter(r => !r.result).length, settled: settled.length, won,
    hitRate: settled.length ? won / settled.length : null, expHitRate: settled.length ? expHits / settled.length : null,
    staked, profit, roi: staked ? profit / staked : null, expectedProfit: expected, maxDrawdown: maxDD,
    bySport: Object.values(bySport).sort((a, b) => b.profit - a.profit), curve,
  };
};

// ── Disciplina: límites diarios y día defensivo ─────────────────────────
export const discipline = (s = loadSettings(), rows = loadHistory()) => {
  const today = new Date().toDateString();
  // Cuentan las apuestas que has marcado como hechas (o ya liquidadas), no cada análisis
  const t = rows.filter(r => (r.stake || 0) > 0 && (r.placed || r.result) && new Date(r.placedAt || r.at).toDateString() === today);
  const stakedToday = t.reduce((a, r) => a + r.stake, 0);
  const plToday = t.reduce((a, r) => a + betProfit(r), 0);
  const maxStake = s.bankroll * (s.maxDayStakePct ?? 10) / 100;
  const stopLoss = s.bankroll * (s.stopLossPct ?? 5) / 100;
  const reasons = [];
  if (t.length >= (s.maxBetsDay ?? 5)) reasons.push({ k: 'bets', es: 'Has llegado al máximo de {0} apuestas hoy.', a: [s.maxBetsDay ?? 5] });
  if (stakedToday >= maxStake) reasons.push({ k: 'stake', es: 'Has apostado {0} hoy: es tu límite diario ({1} % de la banca).', a: [stakedToday, s.maxDayStakePct ?? 10] });
  if (plToday <= -stopLoss) reasons.push({ k: 'loss', es: 'Llevas {0} de pérdidas hoy: salta el stop-loss ({1} % de la banca).', a: [plToday, s.stopLossPct ?? 5] });
  return { defensive: reasons.length > 0, reasons, betsToday: t.length, stakedToday, plToday, maxStake, stopLoss, left: Math.max(0, maxStake - stakedToday) };
};
export const clearHistory = () => { try { localStorage.removeItem(HKEY); } catch { /* */ } };

// ── Modelo INFERNO (fórmula original, pesos a mano, sin calibrar) ───────
const americanToProbability = (odds) => (odds > 0 ? 100 / (odds + 100) : Math.abs(odds) / (Math.abs(odds) + 100));
export const decimalToAmerican = (d) => (d >= 2 ? Math.round((d - 1) * 100) : Math.round(-100 / (d - 1)));
export const infernoModel = (a, b, ovA = {}, ovB = {}, oddsDecA = null) => {
  const A = fighterFactors(a, ovA), B = fighterFactors(b, ovB);
  let scoreA = 50, scoreB = 50;
  if (A.style === 'KOArtist' && B.chin === 'Compromised') scoreA += 22;
  else if (A.style === 'Wrestler' && B.style === 'Brawler') scoreA += 15;
  if (A.momentum === 'WinStreak') scoreA += 8;
  if (A.momentum === 'ComingOffKO') scoreA -= 15;
  if (B.momentum === 'WinStreak') scoreB += 8;
  if (B.momentum === 'ComingOffKO') scoreB -= 15;
  scoreA -= A.weightCut * 0.8;
  scoreB -= B.weightCut * 0.8;
  if (A.gasTank > 8 && B.gasTank < 5) scoreA += 10;
  const p = scoreA / (scoreA + scoreB);
  const american = oddsDecA > 1 ? decimalToAmerican(oddsDecA) : null;
  const bookie = american != null ? americanToProbability(american) : null;
  const edge = bookie != null ? (p - bookie) * 100 : null;
  return { p, scoreA, scoreB, bookie, edge, bet: edge != null && edge > 5 };
};
