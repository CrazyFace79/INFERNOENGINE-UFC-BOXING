import React from 'react';
import { Helmet } from 'react-helmet';
import { Database, CheckCircle2, AlertTriangle } from 'lucide-react';
import meta from '@/data/meta.json';
import a from '@/data/ufc_analytics.json';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const Bar = ({ v }) => (
  <div className="flex items-center gap-2">
    <div className="flex-1 bg-slate-800 h-2 rounded"><div className={`h-2 rounded ${v >= 85 ? 'bg-green-600' : v >= 60 ? 'bg-yellow-500' : 'bg-red-600'}`} style={{ width: `${v}%` }} /></div>
    <span className="w-14 text-right font-mono text-sm text-slate-300">{v} %</span>
  </div>
);

const DataQualityDashboard = () => (
  <>
    <Helmet><title>{tt("Calidad de datos · TRAZOPS")}</title></Helmet>
    <div className="p-8 space-y-6">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-900 rounded-lg flex items-center justify-center"><Database className="w-6 h-6 text-white" /></div>
        <div>
          <h1 className="text-4xl font-bold text-white">{tt("Calidad de datos")}</h1>
          <p className="text-slate-400">{tt("Qué cubre la base de datos y qué le falta")}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {[
          [tt("Fuente"), meta.source],
          [tt("Cobertura"), `${new Date(meta.first_event).toLocaleDateString(LOCALE)} → ${new Date(meta.last_event).toLocaleDateString(LOCALE)}`],
          [tt("Construida"), new Date(meta.built).toLocaleString(LOCALE)],
          [tt("Eventos / combates"), `${meta.events} / ${meta.fights.toLocaleString(LOCALE)}`],
          [tt("Combates con estadísticas detalladas"), `${a.fight_stats_coverage} %`],
          [tt("Luchadores (activos)"), `${meta.fighters.toLocaleString(LOCALE)} (${meta.active_fighters})`],
        ].map(([k, v]) => (
          <div key={k} className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
            <div className="text-xs text-slate-500">{tt(k)}</div>
            <div className="text-white font-semibold mt-1">{v}</div>
          </div>
        ))}
      </div>

      <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6">
        <h2 className="text-lg font-bold text-white mb-4">{tt("Datos completos por campo")}</h2>
        <div className="grid grid-cols-12 text-xs text-slate-500 mb-2"><span className="col-span-4">Campo</span><span className="col-span-4">{tt("Todos los luchadores")}</span><span className="col-span-4">{tt("Activos")}</span></div>
        {a.completeness.map(c => (
          <div key={c.field} className="grid grid-cols-12 gap-4 items-center py-1.5">
            <span className="col-span-4 text-sm text-slate-300">{tt(c.field)}</span>
            <span className="col-span-4"><Bar v={c.all} /></span>
            <span className="col-span-4"><Bar v={c.active} /></span>
          </div>
        ))}
        <p className="text-xs text-slate-500 mt-4">{tt("Los huecos son casi todos de luchadores de los años 90 y 2000, cuando la UFC no registraba alcance ni estadísticas de golpeo. Para los activos la cobertura es casi total.")}</p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6">
          <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-green-500" />{tt("Fiabilidad del modelo")}</h2>
          <table className="w-full text-sm mb-2">
            <thead className="text-xs text-slate-500"><tr><th className="text-left py-1">{tt('Modelo (validado en {0} combates 2022–2026)', meta.model_test_fights)}</th><th>{tt("Acierto")}</th><th>Log-loss</th><th>Brier</th></tr></thead>
            <tbody>
              {Object.values(meta.model_test).map(r => (
                <tr key={r.model} className={r.model === 'Elo + factores' ? 'text-white font-semibold' : 'text-slate-400'}>
                  <td className="py-1">{tt(r.model)}</td><td className="text-center">{(r.accuracy * 100).toFixed(1)} %</td><td className="text-center">{r.log_loss}</td><td className="text-center">{r.brier}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-slate-500 mt-2">{tt("En MMA los mejores modelos públicos aciertan alrededor del 60–65 %. Log-loss y Brier: cuanto más bajos, mejor. Los factores (mentón, estilo, momentum, edad, debut…) mejoran claramente al Elo solo.")}</p>
        </div>
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6">
          <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-yellow-500" />{tt("Limitaciones")}</h2>
          <ul className="text-sm text-slate-300 space-y-1 list-disc pl-5">
            <li>{tt("Solo cuenta combates dentro de la UFC (no Bellator, PFL, ONE…).")}</li>
            <li>{tt("Los debutantes empiezan con Elo 1500 y su predicción es poco fiable.")}</li>
            <li>{tt("Lesiones, cortes de peso y cambios de campamento no están en los datos: puedes meterlos a mano en el analizador.")}</li>
            <li>{tt("Las carteleras futuras se cargan a mano y pueden cambiar.")}</li>
            <li>{tt("Boxeo, K-1, tenis, fútbol y NBA usan datos de ejemplo.")}</li>
          </ul>
        </div>
      </div>
    </div>
  </>
);

export default DataQualityDashboard;
