import React from 'react';
import { STYLES, CHINS, MOMENTUMS, LABELS, fighterFactors } from '@/lib/ufcModel';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const sel = 'w-full p-1.5 rounded-md bg-slate-800 border border-slate-700 text-white text-sm';

const FactorPanel = ({ fighter, ov, setOv }) => {
  const auto = fighterFactors(fighter);
  const cur = fighterFactors(fighter, ov);
  const set = (k, v) => setOv(o => ({ ...o, [k]: v }));
  const changed = (k) => ov[k] !== undefined && ov[k] !== auto[k];
  const tag = (k) => changed(k) ? <span className="text-amber-400 text-[10px] ml-1">({tt('manual')})</span> : <span className="text-slate-600 text-[10px] ml-1">(auto)</span>;
  const f = fighter.factors || {};

  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 space-y-3">
      <div className="flex justify-between items-center">
        <h3 className="font-bold text-white">{fighter.name}</h3>
        {Object.keys(ov).length > 0 && <button onClick={() => setOv({})} className="text-xs text-slate-400 hover:text-white underline">{tt("Restaurar auto")}</button>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className="text-xs text-slate-400">{tt("Estilo")}{tag('style')}
          <select className={sel} value={cur.style} onChange={e => set('style', e.target.value)}>{STYLES.map(s => <option key={s} value={s}>{tt(LABELS[s])}</option>)}</select>
        </label>
        <label className="text-xs text-slate-400">{tt("Mentón")}{tag('chin')}
          <select className={sel} value={cur.chin} onChange={e => set('chin', e.target.value)}>{CHINS.map(s => <option key={s} value={s}>{tt(LABELS[s])}</option>)}</select>
        </label>
        <label className="text-xs text-slate-400 col-span-2">{tt("Momentum")}{tag('momentum')}
          <select className={sel} value={cur.momentum} onChange={e => set('momentum', e.target.value)}>{MOMENTUMS.map(s => <option key={s} value={s}>{tt(LABELS[s])}</option>)}</select>
        </label>
        <label className="text-xs text-slate-400">{tt('Cardio')}: {Number(cur.gasTank).toFixed(1)}{tag('gasTank')}
          <input type="range" min="1" max="10" step="0.5" value={cur.gasTank} onChange={e => set('gasTank', parseFloat(e.target.value))} className="w-full accent-red-600" />
        </label>
        <label className="text-xs text-slate-400">{tt('Corte de peso')}: {cur.weightCut}{tag('weightCut')}
          <input type="range" min="1" max="10" step="1" value={cur.weightCut} onChange={e => set('weightCut', parseInt(e.target.value, 10))} className="w-full accent-red-600" />
        </label>
      </div>
      <p className="text-[11px] text-slate-500">{tt('Datos: le han tumbado {0} veces · {1} derrotas por KO · {2} combates UFC. Corte de peso: 1 = cómodo, 10 = agónico (5 = neutro).', f.kd_received ?? '—', f.ko_losses ?? '—', f.ufc_fights ?? '—')}</p>
    </div>
  );
};

export default FactorPanel;
