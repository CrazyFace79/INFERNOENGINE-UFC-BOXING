import React from 'react';
import { Helmet } from 'react-helmet';
import { LifeBuoy } from 'lucide-react';
import { tt, money, CUR, LOCALE, isEN, DEFAULT_ODDS_FMT } from '@/i18n/tt';

const FAQ_ES = [
  ['¿De dónde salen los datos?', 'De UFCStats, la web oficial de estadísticas de la UFC: todos los eventos desde UFC 2 (1994), con estadísticas asalto a asalto. La base de datos se puede actualizar con el script build_ufc_db.py.'],
  ['¿Cómo calcula la probabilidad?', 'Parte del Elo de cada luchador (calculado combate a combate desde 1994) y le suma factores de combate: noqueador contra mentón castigado, wrestler contra fajador o striker, si viene de perder por KO, racha, cardio, edad, alcance, debut y corte de peso. El peso de cada factor no está puesto a ojo: sale de ajustar el modelo a los combates de 2005–2021 y comprobarlo en 2022–2026. Puedes ver cuánto suma cada factor en el analizador y cambiarlos a mano.'],
  ['¿Qué factores pesan más?', 'Según el histórico: la edad (unos 15 puntos por cada 10 años de diferencia), ser debutante (−10), wrestler contra fajador (+7), venir de perder por KO (−5) y noqueador contra mentón castigado (+4). La racha de victorias y el cardio apenas cambian nada cuando ya cuentas el Elo.'],
  ['¿Qué es el EV?', 'El valor esperado: lo que ganarías de media por cada euro apostado si la probabilidad del modelo es correcta. EV = probabilidad × (cuota − 1) − (1 − probabilidad). Solo tiene sentido apostar cuando es positivo.'],
  ['¿Qué es la cuota justa?', '1 ÷ probabilidad. Si la casa paga más que la cuota justa, hay valor según el modelo.'],
  ['¿Cuánto apuesto? (Kelly)', 'El criterio de Kelly calcula el porcentaje óptimo de banca. Como es muy agresivo, la app usa una fracción (10 % por defecto). Cambia la banca y la fracción en Ajustes del modelo.'],
  ['¿Qué es «mercado sin margen»?', 'Las casas suman más del 100 % entre las dos cuotas: ese exceso es su margen. La matriz lo quita para que veas la probabilidad real que el mercado da a cada luchador.'],
  ['¿Cómo cargo cuotas automáticamente?', 'Consigue una clave gratuita en the-odds-api.com, pégala en API Keys y pulsa «Cargar cuotas en vivo» en la Matriz de predicciones.'],
  ['¿Es fiable?', 'En los combates de 2022–2026, que el modelo no vio al entrenarse, acierta el 61 % (el Elo solo, el 56 %). Es una base sólida, no una bola de cristal: lesiones o cambios de campamento tienes que meterlos tú.'],
  ['¿Y boxeo, K-1, tenis, fútbol, NBA?', 'Esas secciones funcionan con datos de ejemplo. Solo la UFC tiene base de datos real por ahora.'],
];

const FAQ_EN = [
  ['Where does the data come from?', 'Public, official sources: UFCStats for every UFC event since 1994 (round-by-round stats), football-data/open-matchday for 37 soccer leagues, tennis-data for ATP/WTA with closing odds, nflverse for the NFL and ESPN/FiveThirtyEight for the NBA. Odds history comes from real sportsbooks.'],
  ['How is the probability calculated?', 'Each sport has its own Elo rating, updated game by game. In the UFC we add fight factors (KO artist vs questionable chin, wrestler vs brawler/striker, coming off a KO loss, streaks, cardio, age, reach, debut and weight cut). Factor weights are not hand-picked: they come from fitting the model on 2005–2021 and testing it on 2022–2026.'],
  ['Why "model + market"?', 'In the backtests, the model alone loses money against sportsbook odds in every sport: the books are sharp. What made money is blending the model with the no-vig market price and betting only when both point to value. That is what the app uses whenever you enter the odds for every outcome.'],
  ['Which sport makes the most money?', 'See "Where is the money?". In the backtests: UFC (+6 % ROI, best on opening lines) and WTA tennis (+6 %) were the most reliable; ATP tennis and soccer were positive only when shopping for the best price; NBA and NFL lost money with this approach.'],
  ['What is EV?', 'Expected value: what you would win on average per dollar staked if the model probability is correct. EV = probability × (decimal odds − 1) − (1 − probability). Only bet when it is positive.'],
  ['What are fair odds?', '1 ÷ probability. If the sportsbook pays more than the fair odds, there is value according to the model.'],
  ['How much should I bet? (Kelly)', 'The Kelly criterion gives the optimal share of your bankroll. Because full Kelly is very aggressive, the app uses a fraction (10 % by default). Change bankroll and fraction in Model settings.'],
  ['What is the "no-vig market"?', 'Sportsbooks price both sides above 100 %: the excess is their margin (vig/juice). Removing it shows the true probability the market assigns to each side.'],
  ['How do I load odds automatically?', 'Get a free key at the-odds-api.com, paste it in API Keys and click "Load live odds" in the Prediction matrix. In English mode the app requests US sportsbooks.'],
  ['Is it reliable?', 'The UFC model hits 62 % on unseen 2022–2026 fights (Elo alone: 56 %); NBA and NFL Elo hit ~64–65 %, tennis ~65 %. Closing odds are still sharper, which is why the app blends both. It is a solid base, not a crystal ball: injuries or camp changes must be entered manually.'],
  ['Boxing and K-1?', 'There are no open databases for boxing or K-1 results and odds, so those sections use sample fights and derive the probability from the no-vig odds.'],
];
const FAQ = isEN ? FAQ_EN : FAQ_ES;

const HelpPage = () => (
  <>
    <Helmet><title>{tt("Ayuda · TRAZOPS")}</title></Helmet>
    <div className="p-8 space-y-6 max-w-4xl">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-900 rounded-lg flex items-center justify-center"><LifeBuoy className="w-6 h-6 text-white" /></div>
        <div><h1 className="text-4xl font-bold text-white">{tt("Ayuda")}</h1><p className="text-slate-400">{tt("Cómo funciona la app")}</p></div>
      </div>
      <div className="space-y-3">
        {FAQ.map(([q, a]) => (
          <details key={q} className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 group" open={q.startsWith('¿Cómo calcula') || q.startsWith('How is')}>
            <summary className="font-semibold text-white cursor-pointer">{q}</summary>
            <p className="mt-2 text-slate-400 text-sm">{a}</p>
          </details>
        ))}
      </div>
      <p className="text-xs text-slate-600">{isEN ? 'For entertainment and information purposes only. 21+. Sports betting is legal only in some states; check your local laws. Gambling problem? Call or text 1-800-GAMBLER.' : 'Juega con responsabilidad. Solo mayores de 18 años. Si el juego deja de ser un entretenimiento, pide ayuda: jugarbien.es'}</p>
    </div>
  </>
);

export default HelpPage;
