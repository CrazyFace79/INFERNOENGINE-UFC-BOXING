import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { SlidersHorizontal } from 'lucide-react';
import { loadSettings, saveSettings, DEFAULT_SETTINGS } from '@/lib/ufcModel';
import { useToast } from '@/components/ui/use-toast';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const Field = ({ label, help, children }) => (
  <div className="py-4 border-b border-slate-800 last:border-0 grid md:grid-cols-2 gap-4 items-center">
    <div><div className="text-white font-semibold">{label}</div><div className="text-xs text-slate-500">{help}</div></div>
    <div>{children}</div>
  </div>
);
const inp = 'w-full p-2 rounded-md bg-slate-800 border border-slate-700 text-white';

const IASettings = () => {
  const [s, setS] = useState(loadSettings());
  const { toast } = useToast();
  const set = (k, v) => setS(x => ({ ...x, [k]: v }));
  const save = () => { saveSettings(s); toast({ title: tt("Ajustes guardados"), description: tt("Se aplican a todos los análisis a partir de ahora.") }); };
  const reset = () => { setS({ ...DEFAULT_SETTINGS }); saveSettings(DEFAULT_SETTINGS); toast({ title: tt("Ajustes restablecidos") }); };

  return (
    <>
      <Helmet><title>{tt("Ajustes del modelo · TRAZOPS")}</title></Helmet>
      <div className="p-8 space-y-6 max-w-4xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-900 rounded-lg flex items-center justify-center"><SlidersHorizontal className="w-6 h-6 text-white" /></div>
          <div>
            <h1 className="text-4xl font-bold text-white">{tt("Ajustes del modelo")}</h1>
            <p className="text-slate-400">{tt("Se usan en el analizador UFC, la matriz y la calculadora. Se guardan en este navegador.")}</p>
          </div>
        </div>
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl px-6">
          <Field label={tt('Banca ({0})', CUR)} help={tt("Capital total que dedicas a apuestas")}>
            <input type="number" min="0" className={inp} value={s.bankroll} onChange={e => set('bankroll', Math.max(0, parseFloat(e.target.value) || 0))} />
          </Field>
          <Field label={tt('Fracción de Kelly: {0} %', (s.kellyFraction * 100).toFixed(0))} help={tt("Parte del Kelly completo que se apuesta. 10–25 % es lo prudente; el Kelly completo es muy agresivo.")}>
            <input type="range" min="0.05" max="1" step="0.05" className="w-full accent-red-600" value={s.kellyFraction} onChange={e => set('kellyFraction', parseFloat(e.target.value))} />
          </Field>
          <Field label={tt('EV mínimo para apostar: {0} %', (s.minEv * 100).toFixed(0))} help={tt("Por debajo de esta ventaja el veredicto es NO APOSTAR")}>
            <input type="range" min="0" max="0.3" step="0.01" className="w-full accent-red-600" value={s.minEv} onChange={e => set('minEv', parseFloat(e.target.value))} />
          </Field>
          <Field label={tt('Ventaja mínima sobre el mercado: {0} puntos', s.minEdge ?? 5)} help={tt("Si metes la cuota de los dos luchadores, se quita el margen de la casa y solo se apuesta si el modelo supera al mercado en estos puntos")}>
            <input type="range" min="0" max="15" step="0.5" className="w-full accent-red-600" value={s.minEdge ?? 5} onChange={e => set('minEdge', parseFloat(e.target.value))} />
          </Field>
          <Field label={tt('Riesgo máximo aceptado: {0}', s.maxRisk)} help={tt("Puntuación de riesgo (lesiones, sustitutos, pocos datos, edad…) a partir de la cual no se apuesta")}>
            <input type="range" min="1" max="10" step="1" className="w-full accent-red-600" value={s.maxRisk} onChange={e => set('maxRisk', parseInt(e.target.value, 10))} />
          </Field>
          <Field label={tt('Máximo de apuestas al día: {0}', s.maxBetsDay ?? 5)} help={tt("Al llegar a este número, el sistema entra en DÍA DEFENSIVO y deja de recomendar apuestas")}>
            <input type="range" min="1" max="20" step="1" className="w-full accent-red-600" value={s.maxBetsDay ?? 5} onChange={e => set('maxBetsDay', parseInt(e.target.value, 10))} />
          </Field>
          <Field label={tt('Límite de dinero apostado al día: {0} % de la banca ({1})', s.maxDayStakePct ?? 10, money(s.bankroll * (s.maxDayStakePct ?? 10) / 100))} help={tt("Los stakes se recortan para no pasar de aquí")}>
            <input type="range" min="1" max="50" step="1" className="w-full accent-red-600" value={s.maxDayStakePct ?? 10} onChange={e => set('maxDayStakePct', parseInt(e.target.value, 10))} />
          </Field>
          <Field label={tt('Stop-loss diario: {0} % de la banca ({1})', s.stopLossPct ?? 5, money(s.bankroll * (s.stopLossPct ?? 5) / 100))} help={tt("Si las apuestas liquidadas de hoy pierden esta cantidad, se para hasta mañana")}>
            <input type="range" min="1" max="30" step="1" className="w-full accent-red-600" value={s.stopLossPct ?? 5} onChange={e => set('stopLossPct', parseInt(e.target.value, 10))} />
          </Field>
          <Field label={tt("Factores de combate")} help={tt("Mentón, estilo, momentum, cardio, debut y corte de peso, con los pesos calibrados sobre el histórico. Si lo desactivas, solo se usa el Elo.")}>
            <input type="checkbox" className="w-5 h-5 accent-red-600" checked={s.useFactors !== false} onChange={e => set('useFactors', e.target.checked)} />
          </Field>
          <Field label={tt("Ajuste por edad")} help={tt("Penaliza al luchador mayor, sobre todo a partir de 35 años")}>
            <input type="checkbox" className="w-5 h-5 accent-red-600" checked={s.ageAdj} onChange={e => set('ageAdj', e.target.checked)} />
          </Field>
          <Field label={tt("Ajuste por alcance")} help={tt("Pequeña ventaja al luchador con más alcance")}>
            <input type="checkbox" className="w-5 h-5 accent-red-600" checked={s.reachAdj} onChange={e => set('reachAdj', e.target.checked)} />
          </Field>
        </div>
        <div className="flex gap-3">
          <button onClick={save} className="px-5 py-2 rounded-md bg-red-700 hover:bg-red-600 text-white font-semibold">{tt("Guardar ajustes")}</button>
          <button onClick={reset} className="px-5 py-2 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200">{tt("Restablecer")}</button>
        </div>
      </div>
    </>
  );
};

export default IASettings;
