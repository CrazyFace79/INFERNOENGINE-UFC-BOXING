import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { Swords, CalendarDays, Grid3X3, BrainCircuit, BarChart3, ArrowRight, Trophy, Landmark, Dumbbell, Shield, TrendingUp } from 'lucide-react';
import meta from '@/data/meta.json';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const cards_ = [
  { to: '/rentabilidad', icon: TrendingUp, title: '¿Dónde se gana más?', desc: 'Backtest con cuotas reales de cada deporte: qué estrategia y qué liga han dado beneficio.' },
  { to: '/football', icon: Trophy, title: 'Fútbol', desc: '37 ligas, temporada 2026-27 al día y próximos partidos con su 1X2.' },
  { to: '/tennis', icon: Landmark, title: 'Tenis ATP / WTA', desc: 'Elo general y por superficie, cara a cara y valor contra la cuota.' },
  { to: '/nba', icon: Dumbbell, title: 'NBA', desc: 'Elo de los 30 equipos con la temporada 2026-27 en curso.' },
  { to: '/nfl', icon: Shield, title: 'NFL', desc: 'Próximas jornadas con moneyline y EV calculado.' },
  { to: '/ufc', icon: Swords, title: 'Analizador UFC', desc: 'Elige dos luchadores, mete la cuota y el modelo te dice si hay valor y cuánto apostar.' },
  { to: '/upcoming-events', icon: CalendarDays, title: 'Próximos eventos', desc: 'Carteleras anunciadas con la probabilidad y la cuota justa de cada combate.' },
  { to: '/prediction-matrix', icon: Grid3X3, title: 'Matriz de predicciones', desc: 'Todos los combates en una tabla. Escribe las cuotas y ves el EV de golpe.' },
  { to: '/jarvis', icon: BrainCircuit, title: 'Asistente', desc: 'Pregunta por cualquier luchador, combate o división en lenguaje normal.' },
  { to: '/analytics', icon: BarChart3, title: 'Estadísticas', desc: 'Cómo terminan los combates, récords históricos y fiabilidad del modelo.' },
];

// En EE. UU. primero NFL/NBA/UFC; en España primero fútbol
const US_ORDER = ['/rentabilidad', '/nfl', '/nba', '/ufc', '/tennis', '/football'];
const cards = isEN ? [...cards_].sort((a, b) => (US_ORDER.indexOf(a.to) + 1 || 99) - (US_ORDER.indexOf(b.to) + 1 || 99)) : cards_;

const HomePage = () => (
  <>
    <Helmet><title>TRAZOPS · Sports Analyzer</title></Helmet>
    <div className="p-8 max-w-6xl mx-auto">
      <div className="text-center my-10">
        <div className="text-xs tracking-[0.4em] text-red-500 font-bold mb-3">TRAZOPS</div>
        <h1 className="text-5xl md:text-6xl font-black text-white">Sports Analyzer</h1>
        <p className="text-slate-400 mt-4 max-w-2xl mx-auto">
          {tt("UFC, fútbol, tenis, NBA y NFL con datos reales al día: más de 400.000 partidos y combates, modelos validados en temporadas que no han visto y backtest contra las cuotas de las casas.")}
        </p>
        <Link to="/dashboard" className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-lg bg-red-700 hover:bg-red-600 text-white font-bold">{tt("Ir al panel")} <ArrowRight className="w-4 h-4" /></Link>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map(({ to, icon: Icon, title, desc }) => (
          <Link key={to} to={to} className="bg-slate-900/70 border border-slate-800 hover:border-red-700 rounded-xl p-6 transition-colors group">
            <Icon className="w-7 h-7 text-red-500 mb-3" />
            <h3 className="text-lg font-bold text-white">{tt(title)}</h3>
            <p className="text-sm text-slate-400 mt-1">{tt(desc)}</p>
            <span className="text-sm text-red-400 mt-3 inline-flex items-center gap-1 group-hover:gap-2 transition-all">{tt("Abrir")} <ArrowRight className="w-4 h-4" /></span>
          </Link>
        ))}
      </div>
    </div>
  </>
);

export default HomePage;
