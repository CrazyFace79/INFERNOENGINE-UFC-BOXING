import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { discipline, loadSettings } from '@/lib/ufcModel';
import { tt, money } from '@/i18n/tt';

// Día defensivo: si se superan los límites diarios, el sistema deja de recomendar apuestas.
export const reasonText = (r) => tt(r.es, r.k === 'bets' ? r.a[0] : money(Math.abs(r.a[0])), r.a[1]);

const DisciplineBanner = ({ compact = false, tick = 0 }) => {
  const s = loadSettings();
  const d = discipline(s);
  if (d.defensive) {
    return (
      <div className="rounded-xl border border-red-500/50 bg-red-950/40 p-4 flex gap-3 items-start">
        <ShieldAlert className="w-6 h-6 text-red-400 shrink-0 mt-0.5" />
        <div>
          <div className="text-red-300 font-black tracking-wide">{tt('DÍA DEFENSIVO')}</div>
          <div className="text-sm text-slate-300">{tt('Hoy el sistema no recomienda más apuestas. No apostar también es una decisión.')}</div>
          <ul className="text-xs text-slate-400 mt-1 list-disc ml-4">{d.reasons.map(r => <li key={r.k}>{reasonText(r)}</li>)}</ul>
          {!compact && <Link to="/ia-settings" className="text-xs text-red-400 underline">{tt('Cambiar límites')}</Link>}
        </div>
      </div>
    );
  }
  if (compact) return null;
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 flex gap-3 items-center text-sm">
      <ShieldCheck className="w-5 h-5 text-green-400 shrink-0" />
      <span className="text-slate-300">
        {tt('Disciplina de hoy: {0} de {1} apuestas · apostado {2} de {3} · resultado {4}.', d.betsToday, s.maxBetsDay ?? 5, money(d.stakedToday), money(d.maxStake), `${d.plToday >= 0 ? '+' : '−'}${money(Math.abs(d.plToday))}`)}
      </span>
    </div>
  );
};

export default DisciplineBanner;
