import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Home,
  LayoutDashboard, 
  Swords, 
  Trophy, 
  Dumbbell,
  Zap,
  Settings,
  BrainCircuit,
  HandMetal,
  PersonStanding,
  Landmark,
  KeyRound,
  SlidersHorizontal,
  Database,
  Users,
  BarChart,
  Crown,
  CalendarDays,
  BellRing,
  LifeBuoy,
  Download
} from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const SidebarNavigation = () => {
  const location = useLocation();
  const { t } = useLanguage();
  
  const navItems = [
    { path: '/', icon: Home, label: tt("Inicio") },
    { path: '/dashboard', icon: LayoutDashboard, label: tt("Panel UFC") },
    { path: '/upcoming-events', icon: CalendarDays, label: tt("Próximos eventos") },
    { path: '/jarvis', icon: BrainCircuit, label: tt("Asistente") },
    { path: '/alerts', icon: BellRing, label: tt("Alertas") },
    { path: '/rentabilidad', icon: Crown, label: tt("¿Dónde se gana más?") },
    { path: '/analytics', icon: BarChart, label: tt("Estadísticas UFC") },
    { type: 'divider', label: tt("Analizadores") },
    { path: '/ufc', icon: Swords, label: 'UFC' },
    { path: '/boxing', icon: HandMetal, label: tt("Boxeo") },
    { path: '/k1', icon: PersonStanding, label: 'K-1' },
    { path: '/football', icon: Trophy, label: tt("Fútbol") },
    { path: '/nba', icon: Dumbbell, label: 'NBA' },
    { path: '/nfl', icon: Database, label: 'NFL' },
    { path: '/tennis', icon: Landmark, label: tt("Tenis ATP / WTA") },
    { type: 'divider', label: tt("Herramientas") },
    { path: '/god-mode', icon: Zap, label: tt("Calculadora EV / Kelly") },
    { path: '/prediction-matrix', icon: Users, label: tt("Matriz de predicciones") },
    { path: '/predictions', icon: BrainCircuit, label: tt("Historial y resultados") },
    { path: '/export', icon: Download, label: tt("Generador de archivos") },
    { type: 'divider', label: tt("Cuenta") },
    { path: '/pricing', icon: Crown, label: tt('Planes'), highlight: true },
    { path: '/premium', icon: KeyRound, label: tt("Propietario") },
    { path: '/data-quality', icon: Database, label: tt("Calidad de datos") },
    { path: '/ia-settings', icon: SlidersHorizontal, label: tt("Ajustes del modelo") },
    { path: '/api-keys', icon: KeyRound, label: 'API Keys' },
    { path: '/settings', icon: Settings, label: tt("Ajustes") },
    { path: '/help', icon: LifeBuoy, label: tt("Ayuda") }
  ];

  // En inglés (EE. UU.) los deportes americanos primero
  if (isEN) {
    const order = ['/nfl', '/nba', '/ufc', '/tennis', '/football', '/boxing', '/k1'];
    const start = navItems.findIndex(i => i.path === '/ufc') ;
    const sports = navItems.filter(i => order.includes(i.path)).sort((a, b) => order.indexOf(a.path) - order.indexOf(b.path));
    const firstIdx = navItems.findIndex(i => order.includes(i.path));
    const rest = navItems.filter(i => !order.includes(i.path));
    navItems.splice(0, navItems.length, ...rest.slice(0, firstIdx), ...sports, ...rest.slice(firstIdx));
  }

  return (
    <nav className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-red-900 rounded-lg flex items-center justify-center">
            <BrainCircuit className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">TRAZOPS</h1>
            <p className="text-xs text-slate-400">Sports Analyzer</p>
          </div>
        </div>
      </div>
      
      <div className="flex-1 py-6 px-3 space-y-1 overflow-y-auto scrollbar-thin">
        {navItems.map((item, index) => {
          if (item.type === 'divider') {
            return (
              <div key={`divider-${index}`} className="px-4 pt-4 pb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {item.label}
              </div>
            );
          }
          
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          
          return (
            <Link key={item.path} to={item.path}>
              <motion.div
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-lg transition-all
                  ${isActive 
                    ? 'bg-gradient-to-r from-red-700 to-red-900 text-white shadow-lg shadow-red-900/30' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }
                  
                  ${item.highlight && !isActive ? 'border border-yellow-500/30' : ''}
                `}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
                 {item.premium && (
                  <span className="ml-auto text-xs bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full">
                    $
                  </span>
                )}
                {item.highlight && !isActive && (
                  <span className="ml-auto text-xs bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full">
                    $
                  </span>
                )}
              </motion.div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default SidebarNavigation;