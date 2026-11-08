import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { Settings, User, Download, Trash2, SlidersHorizontal } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { loadHistory, clearHistory, allFighters } from '@/lib/ufcModel';
import { useTheme } from '@/contexts/ThemeContext';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT, LANG, setLang } from '@/i18n/tt';

const PKEY = 'trazops_profile';
const loadProfile = () => { try { return JSON.parse(localStorage.getItem(PKEY)) || { name: '', currency: '€' }; } catch { return { name: '', currency: '€' }; } };

const download = (name, text, type = 'text/csv;charset=utf-8') => {
  const url = URL.createObjectURL(new Blob(['﻿' + text], { type }));
  const a = document.createElement('a'); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url);
};

const Box = ({ icon: Icon, title, children }) => (
  <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6">
    <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Icon className="w-5 h-5 text-red-500" />{title}</h2>
    {children}
  </div>
);
const btn = 'px-4 py-2 rounded-md text-sm font-semibold';

const SettingsPage = () => {
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();
  const [p, setP] = useState(loadProfile());

  const saveProfile = () => { try { localStorage.setItem(PKEY, JSON.stringify(p)); } catch { /* */ } toast({ title: tt("Perfil guardado") }); };
  const exportFighters = () => {
    const cols = ['name', 'weight_class', 'record', 'elo', 'division_rank'];
    const sc = ['age', 'reach', 'stance', 'slpm', 'sapm', 'striking_accuracy', 'striking_defense', 'takedown_avg', 'takedown_accuracy', 'takedown_defense', 'sub_avg', 'win_streak', 'loss_streak'];
    const rows = allFighters.map(f => [...cols.map(c => f[c] ?? ''), ...sc.map(c => f.stats[c] ?? '')].join(';'));
    download('luchadores_ufc_trazops.csv', [...cols, ...sc].join(';') + '\n' + rows.join('\n'));
  };
  const exportHistory = () => {
    const h = loadHistory();
    if (!h.length) { toast({ title: tt("No hay predicciones que exportar") }); return; }
    download('predicciones_trazops.csv', 'fecha;deporte;a;b;cuota;prob;ev;veredicto;stake\n' + h.map(r => [r.at, r.sport, r.a, r.b, r.odds, r.probability, r.ev, r.verdict, r.stake].join(';')).join('\n'));
  };
  const wipe = () => {
    clearHistory();
    try { ['trazops_ufc_settings', PKEY].forEach(k => localStorage.removeItem(k)); } catch { /* */ }
    setP({ name: '', currency: '€' });
    toast({ title: tt("Datos locales borrados") });
  };

  return (
    <>
      <Helmet><title>{tt("Ajustes · TRAZOPS")}</title></Helmet>
      <div className="p-8 space-y-6 max-w-4xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-900 rounded-lg flex items-center justify-center"><Settings className="w-6 h-6 text-white" /></div>
          <div><h1 className="text-4xl font-bold text-white">{tt("Ajustes")}</h1><p className="text-slate-400">{tt("Todo se guarda en este navegador")}</p></div>
        </div>

        <Box icon={User} title={tt("Perfil")}>
          <div className="grid md:grid-cols-3 gap-4">
            <label className="text-sm text-slate-400">{tt('Nombre')}
              <input value={p.name} onChange={e => setP({ ...p, name: e.target.value })} className="mt-1 w-full p-2 rounded-md bg-slate-800 border border-slate-700 text-white" />
            </label>
            <label className="text-sm text-slate-400">{tt("Tema")}
              <select value={theme} onChange={e => setTheme(e.target.value)} className="mt-1 w-full p-2 rounded-md bg-slate-800 border border-slate-700 text-white">
                <option value="dark">{tt("Oscuro")}</option><option value="light">{tt("Claro")}</option>
              </select>
            </label>
            <label className="text-sm text-slate-400">{tt('Idioma')}
              <select value={LANG} onChange={e => setLang(e.target.value)} className="mt-1 w-full p-2 rounded-md bg-slate-800 border border-slate-700 text-white">
                <option value="en">English (US)</option><option value="es">Español</option>
              </select>
            </label>
          </div>
          <button onClick={saveProfile} className={`${btn} mt-4 bg-red-700 hover:bg-red-600 text-white`}>{tt("Guardar")}</button>
        </Box>

        <Box icon={SlidersHorizontal} title={tt("Modelo y banca")}>
          <p className="text-sm text-slate-400 mb-3">{tt("Banca, fracción de Kelly, EV mínimo y riesgo máximo.")}</p>
          <Link to="/ia-settings" className={`${btn} inline-block bg-slate-800 hover:bg-slate-700 text-slate-200`}>{tt("Abrir ajustes del modelo")}</Link>
        </Box>

        <Box icon={Download} title={tt("Exportar")}>
          <div className="flex flex-wrap gap-3">
            <button onClick={exportFighters} className={`${btn} bg-slate-800 hover:bg-slate-700 text-slate-200`}>{tt('Luchadores ({0}) en CSV', allFighters.length)}</button>
            <button onClick={exportHistory} className={`${btn} bg-slate-800 hover:bg-slate-700 text-slate-200`}>{tt("Mis predicciones en CSV")}</button>
          </div>
        </Box>

        <Box icon={Trash2} title={tt("Borrar datos locales")}>
          <p className="text-sm text-slate-400 mb-3">{tt("Elimina tu historial de predicciones, el perfil y los ajustes del modelo de este navegador. La base de datos UFC no se toca.")}</p>
          <button onClick={wipe} className={`${btn} bg-red-900/60 hover:bg-red-800 text-red-100`}>{tt("Borrar todo")}</button>
        </Box>
      </div>
    </>
  );
};

export default SettingsPage;
