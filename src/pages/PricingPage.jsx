import React from 'react';
import { Helmet } from 'react-helmet';
import { CheckCircle, Crown } from 'lucide-react';
import { STRIPE_LINKS, CONTACT_EMAIL } from '@/config/stripe';
import { tt, isEN } from '@/i18n/tt';

const PLANS = [
  { id: 'pro', name: 'PRO', price: 29, features: ['Analizadores de UFC, NFL, NBA, fútbol y tenis', 'Probabilidad del modelo y cuota justa', 'Calculadora EV / Kelly', 'Historial de predicciones'] },
  { id: 'elite', name: 'ELITE', price: 79, popular: true, features: ['Todo lo de PRO', 'Recomendaciones modelo + mercado', '¿Dónde se gana más? (backtests con cuotas reales)', 'Matriz de predicciones con cuotas en vivo', 'Alertas de valor'] },
  { id: 'black', name: 'BLACK', price: 149, features: ['Todo lo de ELITE', 'Factores de combate UFC y modelo INFERNO', 'Exportación completa de las bases de datos', 'Actualizaciones prioritarias'] },
  { id: 'enterprise', name: 'ENTERPRISE', price: 499, features: ['Todo lo de BLACK', 'Acceso por API a datos y modelos', 'Marca blanca', 'Modelos a medida y varios usuarios'] },
];

const PricingPage = () => (
  <>
    <Helmet><title>{tt('Planes')} · TRAZOPS</title></Helmet>
    <div className="p-8 space-y-8">
      <div className="text-center max-w-3xl mx-auto">
        <Crown className="w-14 h-14 text-red-500 mx-auto mb-3" />
        <h1 className="text-5xl font-black text-white">{tt('Planes')}</h1>
        <p className="text-lg text-slate-400 mt-3">{tt('Analítica de apuestas basada en datos: modelos validados en temporadas que no han visto y backtests con cuotas reales.')}</p>
      </div>
      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5 max-w-7xl mx-auto">
        {PLANS.map(p => {
          const link = STRIPE_LINKS[p.id];
          const contact = !link && p.id === 'enterprise';
          return (
            <div key={p.id} className={`relative bg-slate-900 rounded-xl p-6 flex flex-col ${p.popular ? 'border-2 border-red-600' : 'border border-slate-800'}`}>
              {p.popular && <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-red-600 text-white px-3 py-0.5 rounded-full text-xs font-bold">{tt('Más popular')}</div>}
              <h2 className="text-xl font-black text-white tracking-wider">{p.name}</h2>
              <p className="text-4xl font-black text-white my-3">${p.price}<span className="text-base text-slate-400 font-normal">/{tt('mes')}</span></p>
              <ul className="space-y-2 text-sm text-slate-300 flex-1">
                {p.features.map(f => <li key={f} className="flex gap-2"><CheckCircle className="w-4 h-4 text-green-500 mt-0.5 shrink-0" /><span>{tt(f)}</span></li>)}
              </ul>
              {link ? (
                <a href={link} target="_blank" rel="noreferrer" className={`mt-6 text-center py-2.5 rounded-lg font-bold ${p.popular ? 'bg-red-700 hover:bg-red-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-white'}`}>{tt('Suscribirse')}</a>
              ) : contact ? (
                <a href={`mailto:${CONTACT_EMAIL}?subject=TRAZOPS%20Enterprise`} className="mt-6 text-center py-2.5 rounded-lg font-bold bg-slate-800 hover:bg-slate-700 text-white">{tt('Contactar')}</a>
              ) : (
                <button disabled className="mt-6 py-2.5 rounded-lg font-bold bg-slate-800 text-slate-500 cursor-not-allowed">{tt('Próximamente')}</button>
              )}
            </div>
          );
        })}
      </div>
      <p className="text-center text-xs text-slate-500 max-w-3xl mx-auto">
        {isEN ? 'Prices in USD, billed monthly. Cancel anytime. Sales tax may apply. For entertainment and information purposes only; no outcome is guaranteed. 21+. Gambling problem? Call 1-800-GAMBLER.'
          : 'Precios en dólares, cobro mensual. Cancela cuando quieras. Pueden aplicarse impuestos. Solo información y entretenimiento; ningún resultado está garantizado. Juega con responsabilidad (+18).'}
      </p>
    </div>
  </>
);

export default PricingPage;
