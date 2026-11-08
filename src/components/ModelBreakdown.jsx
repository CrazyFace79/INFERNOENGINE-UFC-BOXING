import React from 'react';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT, fmtOdds } from '@/i18n/tt';

const ModelBreakdown = ({ model, a, b }) => {
  if (!model) return null;
  const max = Math.max(10, ...model.breakdown.map(r => Math.abs(r.pp)));
  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6">
      <div className="flex flex-wrap justify-between items-end gap-2 mb-4">
        <h2 className="text-xl font-bold text-white">{tt("Por qué da esa probabilidad")}</h2>
        <div className="text-right">
          <div className="text-3xl font-black text-white">{(model.p * 100).toFixed(1)} % <span className="text-slate-500 text-lg font-normal">– {((1 - model.p) * 100).toFixed(1)} %</span></div>
          <div className="text-xs text-slate-500">{a.name} – {b.name} · {tt('cuota justa')} {fmtOdds(1 / model.p)} / {fmtOdds(1 / (1 - model.p))}</div>
        </div>
      </div>
      <div className="space-y-1.5">
        {model.breakdown.map(r => (
          <div key={r.key} className="grid grid-cols-12 items-center gap-2 text-sm">
            <span className="col-span-5 text-slate-300 truncate">{tt(r.label)}</span>
            <div className="col-span-5 flex h-3">
              <div className="w-1/2 flex justify-end">{r.pp < 0 && <div className="bg-slate-500 h-3 rounded-l" style={{ width: `${(-r.pp / max) * 100}%` }} />}</div>
              <div className="w-1/2">{r.pp > 0 && <div className="bg-red-600 h-3 rounded-r" style={{ width: `${(r.pp / max) * 100}%` }} />}</div>
            </div>
            <span className={`col-span-2 text-right font-mono text-xs ${r.pp > 0 ? 'text-red-400' : 'text-slate-400'}`}>{r.pp > 0 ? '+' : ''}{r.pp.toFixed(1)}</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-500 mt-3">{tt('Puntos a favor de {0} (rojo) o de {1} (gris), medidos sobre un combate igualado. Los pesos salen de ajustar el modelo a los combates de 2005–2021 y validarlo en 2022–2026.', a.name, b.name)}</p>
    </div>
  );
};

export default ModelBreakdown;
