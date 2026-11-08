import React from 'react';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const Footer = () => (
    <footer className="mt-auto border-t border-slate-800 px-8 py-4 text-xs text-slate-500 flex flex-wrap justify-between gap-2">
        <span>© {new Date().getFullYear()} TRAZOPS · Sports Analyzer</span>
        <span>{tt('Datos: UFCStats, football-data, tennis-data, nflverse y otras fuentes públicas. Las predicciones son estimaciones, no garantías.')} {isEN ? '21+. Gambling problem? Call 1-800-GAMBLER.' : 'Juega con responsabilidad (+18). Ayuda: jugarbien.es'}</span>
    </footer>
);

export default Footer;
