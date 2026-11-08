import { useState, useCallback } from 'react';
import { fightModel, expectedValue, kellyStake, evLabel, loadSettings, addHistory, noVig, discipline } from '@/lib/ufcModel';
import UFC_COMB from '@/data/sports/ufc_comb.json';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT, fmtOdds } from '@/i18n/tt';
const lg = (p) => Math.log(Math.max(1e-6, p) / Math.max(1e-6, 1 - p));

const assessRisk = (a, b) => {
    let score = 0;
    const factors = [];
    const sa = a.stats || {}, sb = b.stats || {};
    if (sa.has_injury_concern || sb.has_injury_concern) { score += 3; factors.push(tt("Lesión reciente")); }
    if (sa.is_late_replacement || sb.is_late_replacement) { score += 4; factors.push(tt("Sustituto de última hora")); }
    if ((sa.ufc_fights ?? 99) < 3 || (sb.ufc_fights ?? 99) < 3) { score += 2; factors.push(tt("Pocos combates en UFC (datos limitados)")); }
    if ((sa.knocked_down ?? 0) >= 4 || (sb.knocked_down ?? 0) >= 4) { score += 1; factors.push(tt("Mentón castigado (≥4 derribos recibidos)")); }
    if ((sa.loss_streak ?? 0) >= 2 || (sb.loss_streak ?? 0) >= 2) { score += 1; factors.push(tt("Racha de derrotas")); }
    if ((sa.age ?? 0) >= 37 || (sb.age ?? 0) >= 37) { score += 1; factors.push(tt("Edad ≥ 37")); }
    const level = score > 5 ? 'ALTO' : score > 2 ? 'MEDIO' : 'BAJO';
    return { level, score, factors };
};

// Deportes sin Elo (fútbol/NBA de ejemplo): fuerza por % de victorias del récord (fórmula log5)
const recordPct = (r = '') => {
    const n = String(r).split('-').map(Number);
    if (n.length < 2 || n.some(x => !Number.isFinite(x))) return null;
    const [w, l, d = 0] = n, t = w + l + d;
    return t ? Math.min(0.97, Math.max(0.03, (w + d / 2) / t)) : null;
};
const log5 = (a, b) => (a - a * b) / (a + b - 2 * a * b);

export const useGodMode = (sport = 'UFC') => {
    const [decision, setDecision] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const generateDecision = useCallback((fighterA, fighterB, oddsA, overrides = {}, ovA = {}, ovB = {}, oddsB = null) => {
        setIsLoading(true);
        setDecision(null);
        setTimeout(() => {
            const s = { ...loadSettings(), ...overrides };
            const hasElo = fighterA.elo != null && fighterB.elo != null;
            const ra = recordPct(fighterA.record), rb = recordPct(fighterB.record);
            const model = hasElo ? fightModel(fighterA, fighterB, s, ovA, ovB) : null;
            const pModel = hasElo ? model.p : (ra != null && rb != null ? Math.min(0.95, Math.max(0.05, log5(ra, rb))) : 0.5);
            const mk0 = hasElo && oddsB > 1 ? noVig(oddsA, oddsB) : null;
            // Con las dos cuotas: combinación modelo + mercado (validada con cuotas reales 2024–2026)
            const p = mk0 ? 1 / (1 + Math.exp(-(UFC_COMB.w_model * lg(pModel) + UFC_COMB.w_market * lg(mk0.a)))) : pModel;
            const ev = expectedValue(p, oddsA);
            const { stake, pct } = kellyStake(p, oddsA, s.bankroll, s.kellyFraction);
            const risk = assessRisk(fighterA, fighterB);
            const market = oddsB > 1 ? noVig(oddsA, oddsB) : null;
            const edgeOk = !market || (p - market.a) * 100 >= (s.minEdge ?? 5);
            const disc = discipline(s);
            const value = ev > s.minEv && risk.score < s.maxRisk && edgeOk;
            const verdict = value && !disc.defensive ? 'APOSTAR' : 'NO APOSTAR';
            const stakeCap = Math.min(stake, disc.left);

            let explanation = tt('El modelo da a {0} un {1} % de victoria ({2}). ', fighterA.name, (pModel * 100).toFixed(1), hasElo ? `Elo ${fighterA.elo} vs ${fighterB.elo}` : tt('récord {0} vs {1}', fighterA.record, fighterB.record));
            if (mk0) explanation += tt('Combinado con el mercado ({0} % sin margen): {1} %. ', (mk0.a * 100).toFixed(1), (p * 100).toFixed(1));
            explanation += tt('Cuota justa: {0}; la casa paga {1}. ', fmtOdds(1 / p), fmtOdds(oddsA));
            if (verdict === 'APOSTAR') explanation += tt('EV {0} % ({1}), por encima de tu mínimo del {2} %. Riesgo {3}.', (ev * 100).toFixed(1), tt(evLabel(ev)), (s.minEv * 100).toFixed(0), tt(risk.level));
            else if (ev <= s.minEv) explanation += tt('EV {0} %: no supera tu mínimo del {1} %. No hay valor.', (ev * 100).toFixed(1), (s.minEv * 100).toFixed(0));
            else explanation += tt('Hay valor (EV {0} %), pero el riesgo {1} supera tu límite.', (ev * 100).toFixed(1), tt(risk.level));

            if (market && !edgeOk && ev > s.minEv) explanation += tt(' Pero la ventaja sobre el mercado sin margen no llega a {0} puntos.', s.minEdge ?? 5);
            if (value && disc.defensive) explanation += tt(' Hay valor, pero hoy estás en DÍA DEFENSIVO (límites diarios alcanzados): no se recomienda apostar.');
            else if (verdict === 'APOSTAR' && stakeCap < stake) explanation += tt(' Stake recortado a {0} para no pasar tu límite diario.', money(stakeCap));
            if (market) explanation += tt(' Margen de la casa {0} %; ventaja final sobre el mercado {1} puntos.', (market.margin * 100).toFixed(1), ((p - market.a) * 100).toFixed(1));
            const d = {
                breakdown: model?.breakdown || [], market, edgePts: market ? (p - market.a) * 100 : null,
                verdict, probability: p, expectedValue: ev, evClassification: evLabel(ev),
                kellyStake: verdict === 'APOSTAR' ? stakeCap : 0, recommendedStakePercent: verdict === 'APOSTAR' ? (stake ? pct * stakeCap / stake : 0) : 0, defensive: disc.defensive,
                risk, explanation,
            };
            setDecision(d);
            addHistory({ sport, a: fighterA.name, b: fighterB.name, odds: oddsA, probability: p, ev, verdict, stake: +d.kellyStake.toFixed(2), model: pModel });
            setIsLoading(false);
        }, 400);
    }, []);

    return { decision, isLoading, generateDecision };
};
