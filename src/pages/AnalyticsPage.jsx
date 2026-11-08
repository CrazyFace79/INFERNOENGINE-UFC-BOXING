import React from 'react';
import { Helmet } from 'react-helmet';
import { BarChart3 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, LineChart, Line, CartesianGrid } from 'recharts';
import a from '@/data/ufc_analytics.json';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const C = { ko: '#dc2626', sub: '#f59e0b', dec: '#64748b', grid: '#1e293b', axis: '#94a3b8' };
const tip = { contentStyle: { background: '#0f172a', border: '1px solid #334155', borderRadius: 8 }, labelStyle: { color: '#fff' } };

const Box = ({ title, sub, children }) => (
  <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6">
    <h2 className="text-lg font-bold text-white">{title}</h2>
    {sub && <p className="text-xs text-slate-500 mb-4">{sub}</p>}
    {children}
  </div>
);

const Top = ({ title, rows, unit = '' }) => (
  <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
    <h3 className="font-bold text-red-400 mb-2 text-sm">{title}</h3>
    {rows.map((r, i) => (
      <div key={r.name} className="flex justify-between text-sm py-0.5"><span className="text-slate-300"><span className="text-slate-600 inline-block w-5">{i + 1}</span>{r.name}</span><span className="font-mono text-slate-400">{r.v}{unit}</span></div>
    ))}
  </div>
);

const AnalyticsPage = () => {
  const years = a.by_year.filter(y => y.year >= '2000');
  return (
    <>
      <Helmet><title>{tt("Estadísticas · TRAZOPS")}</title></Helmet>
      <div className="p-8 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-900 rounded-lg flex items-center justify-center"><BarChart3 className="w-6 h-6 text-white" /></div>
          <div>
            <h1 className="text-4xl font-bold text-white">{tt("Estadísticas UFC")}</h1>
            <p className="text-slate-400">{tt("Calculadas sobre la base de datos completa")}</p>
          </div>
        </div>

        <Box title={tt("¿Está bien calibrado el modelo?")} sub={tt("Combates desde 2010 agrupados por la probabilidad que el Elo daba al favorito. Si la barra real coincide con la esperada, el modelo no exagera.")}>
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={a.calibration}>
                <CartesianGrid stroke={C.grid} vertical={false} />
                <XAxis dataKey="bucket" stroke={C.axis} fontSize={12} />
                <YAxis stroke={C.axis} fontSize={12} unit=" %" domain={[40, 80]} />
                <Tooltip {...tip} formatter={(v, n) => [`${v} %`, n]} />
                <Legend />
                <Bar dataKey="expected" name={tt("Esperado por el modelo")} fill="#475569" radius={[4, 4, 0, 0]} />
                <Bar dataKey="actual" name={tt("Ganó el favorito (real)")} fill={C.ko} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Box>

        <Box title={tt("Cómo terminan los combates por división")} sub={tt("Desde 2015 · % de victorias por KO/TKO, sumisión y decisión")}>
          <div className="h-80">
            <ResponsiveContainer>
              <BarChart data={a.by_division} layout="vertical" margin={{ left: 60 }}>
                <CartesianGrid stroke={C.grid} horizontal={false} />
                <XAxis type="number" stroke={C.axis} fontSize={12} unit=" %" domain={[0, 100]} />
                <YAxis type="category" dataKey="division" stroke={C.axis} fontSize={11} width={140} />
                <Tooltip {...tip} formatter={(v) => `${v} %`} />
                <Legend />
                <Bar dataKey="ko" stackId="s" name="KO/TKO" fill={C.ko} />
                <Bar dataKey="sub" stackId="s" name={tt("Sumisión")} fill={C.sub} />
                <Bar dataKey="dec" stackId="s" name={tt("Decisión")} fill={C.dec} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Box>

        <Box title={tt("Evolución por año")} sub={tt("% de combates que acaban por KO, sumisión o decisión")}>
          <div className="h-72">
            <ResponsiveContainer>
              <LineChart data={years}>
                <CartesianGrid stroke={C.grid} vertical={false} />
                <XAxis dataKey="year" stroke={C.axis} fontSize={12} />
                <YAxis stroke={C.axis} fontSize={12} unit=" %" />
                <Tooltip {...tip} formatter={(v) => `${v} %`} />
                <Legend />
                <Line dataKey="ko" name="KO/TKO" stroke={C.ko} dot={false} strokeWidth={2} />
                <Line dataKey="sub" name={tt("Sumisión")} stroke={C.sub} dot={false} strokeWidth={2} />
                <Line dataKey="dec" name={tt("Decisión")} stroke={C.dec} dot={false} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Box>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          <Top title={tt("Más victorias en UFC")} rows={a.records.most_wins} />
          <Top title={tt("Más victorias por KO")} rows={a.records.most_ko} />
          <Top title={tt("Más victorias por sumisión")} rows={a.records.most_sub} />
          <Top title={tt("Más victorias en peleas por el título")} rows={a.records.title_wins} />
          <Top title={tt("Elo más alto de la historia")} rows={a.records.elo_peak} />
          <Box title={tt("Asalto en que llegan los finishes")} sub={tt("KO + sumisión desde 2015")}>
            {a.finish_round.map(r => (
              <div key={r.round} className="flex items-center gap-2 text-sm py-0.5">
                <span className="w-8 text-slate-400">R{r.round}</span>
                <div className="flex-1 bg-slate-800 h-2 rounded"><div className="bg-red-600 h-2 rounded" style={{ width: `${(r.fights / a.finish_round[0].fights) * 100}%` }} /></div>
                <span className="w-12 text-right font-mono text-slate-400">{r.fights}</span>
              </div>
            ))}
          </Box>
        </div>
      </div>
    </>
  );
};

export default AnalyticsPage;
