import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { Crown, CheckCircle } from 'lucide-react';
import { OWNER } from '@/config/owner';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const FEATURES = [
  ['Todos los deportes', 'UFC, fútbol (37 ligas), tenis ATP/WTA, NBA y NFL con datos reales'],
  ['Modelos completos', 'Elo, factores de combate y combinación modelo + mercado'],
  ['¿Dónde se gana más?', 'Backtest con cuotas reales de cada deporte y liga'],
  ['Cuotas en vivo', 'Con tu clave de The Odds API en API Keys'],
  ['Historial y exportación', 'Sin límite de predicciones ni de exportaciones a CSV'],
  ['Ajustes del modelo', 'Banca, Kelly, EV mínimo, ventaja mínima y riesgo'],
];

const PremiumPage = () => (
  <>
    <Helmet><title>{tt("Propietario · TRAZOPS")}</title></Helmet>
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <Crown className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <div className="text-xs tracking-[0.4em] text-red-500 font-bold mb-2">TRAZOPS</div>
        <h1 className="text-5xl font-black text-white">{tt("Modo propietario")}</h1>
        <p className="text-xl text-slate-400 mt-3">{tt("Eres el dueño de la app: todo está desbloqueado y sin límites.")}</p>
        <p className="text-sm text-slate-500 mt-2">{tt('Cuenta propietaria:')} <span className="text-slate-300">{OWNER.email}</span></p>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {FEATURES.map(([t, d]) => (
          <div key={t} className="bg-slate-900/70 border border-slate-800 rounded-xl p-5 flex gap-3">
            <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 shrink-0" />
            <div><div className="text-white font-semibold">{tt(t)}</div><div className="text-sm text-slate-400">{tt(d)}</div></div>
          </div>
        ))}
      </div>
      <div className="text-center">
        <Link to="/rentabilidad" className="inline-block px-6 py-3 rounded-lg bg-red-700 hover:bg-red-600 text-white font-bold">{tt("Ver dónde se gana más")}</Link>
      </div>
    </div>
  </>
);

export default PremiumPage;
