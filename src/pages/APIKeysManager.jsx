import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { KeyRound, CheckCircle2, XCircle, ExternalLink } from 'lucide-react';
import { getOddsKey, setOddsKey, fetchMmaOdds } from '@/lib/oddsApi';
import { useToast } from '@/components/ui/use-toast';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const APIKeysManager = () => {
  const { toast } = useToast();
  const [key, setKey] = useState(getOddsKey());
  const [test, setTest] = useState(null);
  const [busy, setBusy] = useState(false);

  const save = () => { setOddsKey(key); toast({ title: key ? tt('API key guardada') : tt('API key eliminada') }); };
  const probe = async () => {
    setBusy(true); setTest(null);
    try {
      const { fights, remaining } = await fetchMmaOdds(key.trim());
      const matched = fights.filter(f => f.a_id && f.b_id).length;
      setTest({ ok: true, msg: tt('Funciona. {0} combates con cuotas ({1} reconocidos en la base de datos). Peticiones restantes este mes: {2}.', fights.length, matched, remaining ?? '—') });
      setOddsKey(key);
    } catch (e) {
      setTest({ ok: false, msg: e.message || tt("No se pudo conectar.") });
    } finally { setBusy(false); }
  };

  return (
    <>
      <Helmet><title>API Keys · TRAZOPS</title></Helmet>
      <div className="p-8 space-y-6 max-w-3xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-900 rounded-lg flex items-center justify-center"><KeyRound className="w-6 h-6 text-white" /></div>
          <div><h1 className="text-4xl font-bold text-white">API Keys</h1><p className="text-slate-400">{tt("Conecta un proveedor de cuotas para que la app las rellene sola")}</p></div>
        </div>

        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-6 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-white">{tt("The Odds API · cuotas de UFC en vivo")}</h2>
            <p className="text-sm text-slate-400 mt-1">{tt("Con esta clave, la Matriz de predicciones carga la mejor cuota de cada luchador entre las casas europeas y británicas y calcula el EV directamente. El plan gratuito da 500 peticiones al mes.")}</p>
            <a href="https://the-odds-api.com/" target="_blank" rel="noreferrer" className="text-sm text-red-400 hover:text-red-300 inline-flex items-center gap-1 mt-2">{tt("Conseguir una clave gratis")} <ExternalLink className="w-3 h-3" /></a>
          </div>
          <input value={key} onChange={e => setKey(e.target.value)} placeholder={tt("Pega aquí tu API key")} className="w-full p-2 rounded-md bg-slate-800 border border-slate-700 text-white font-mono" />
          <div className="flex gap-3">
            <button onClick={save} className="px-4 py-2 rounded-md bg-red-700 hover:bg-red-600 text-white font-semibold text-sm">{tt("Guardar")}</button>
            <button onClick={probe} disabled={!key.trim() || busy} className="px-4 py-2 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm disabled:opacity-40">{busy ? tt('Probando…') : tt('Probar conexión')}</button>
          </div>
          {test && (
            <div className={`flex items-start gap-2 text-sm p-3 rounded ${test.ok ? 'bg-green-500/10 text-green-300' : 'bg-red-500/10 text-red-300'}`}>
              {test.ok ? <CheckCircle2 className="w-4 h-4 mt-0.5" /> : <XCircle className="w-4 h-4 mt-0.5" />}{test.msg}
            </div>
          )}
          <p className="text-xs text-slate-500">{tt("La clave se guarda solo en este navegador y se envía únicamente a api.the-odds-api.com.")}</p>
        </div>
      </div>
    </>
  );
};

export default APIKeysManager;
