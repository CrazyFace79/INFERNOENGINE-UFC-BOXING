import Link from 'next/link'
import { Header } from '@/components/Header'
import { createClient } from '@/lib/supabase/server'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div className="min-h-screen">
      <Header userEmail={user?.email} />

      <main className="max-w-4xl mx-auto px-4 py-16">
        {/* Hero */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4">
            <span className="text-orange-500">🔥</span> INFERNO ENGINE PRO
          </h1>
          <p className="text-xl text-zinc-400 mb-2">
            Análisis profesional de apuestas deportivas
          </p>
          <p className="text-zinc-500">
            UFC • Boxing
          </p>
        </div>

        {/* Value Prop */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          <div className="border border-zinc-800 rounded-lg p-6 bg-zinc-900/30">
            <div className="text-2xl mb-3">📊</div>
            <h3 className="font-semibold text-white mb-2">Expected Value Real</h3>
            <p className="text-sm text-zinc-400">
              Cálculo preciso de EV. Si no hay edge, no hay pick.
            </p>
          </div>

          <div className="border border-zinc-800 rounded-lg p-6 bg-zinc-900/30">
            <div className="text-2xl mb-3">🎯</div>
            <h3 className="font-semibold text-white mb-2">Pocos Picks, Alta Calidad</h3>
            <p className="text-sm text-zinc-400">
              Máximo 3 picks por día. Solo cuando hay valor.
            </p>
          </div>

          <div className="border border-zinc-800 rounded-lg p-6 bg-zinc-900/30">
            <div className="text-2xl mb-3">🛡️</div>
            <h3 className="font-semibold text-white mb-2">Gestión de Riesgo</h3>
            <p className="text-sm text-zinc-400">
              Stakes conservadores. Bankroll primero.
            </p>
          </div>
        </div>

        {/* Philosophy */}
        <div className="border border-zinc-800 rounded-lg p-8 bg-zinc-900/20 mb-16 text-center">
          <h2 className="text-xl font-semibold text-white mb-4">
            Filosofía del Motor
          </h2>
          <p className="text-zinc-400 max-w-2xl mx-auto">
            Días con 0 picks son <span className="text-orange-400">normales</span>.
            No inventamos valor donde no existe.
            No prometemos rentabilidad.
            Solo mostramos oportunidades cuando el análisis dice que hay edge real.
          </p>
        </div>

        {/* CTA */}
        <div className="text-center">
          {user ? (
            <Link
              href="/picks"
              className="inline-block bg-orange-600 hover:bg-orange-500 text-white px-8 py-4 rounded-lg font-semibold transition-colors"
            >
              Ver Picks de Hoy
            </Link>
          ) : (
            <div className="space-y-4">
              <Link
                href="/login"
                className="inline-block bg-orange-600 hover:bg-orange-500 text-white px-8 py-4 rounded-lg font-semibold transition-colors"
              >
                Comenzar Gratis
              </Link>
              <p className="text-sm text-zinc-500">
                Plan FREE: 1 pick/día • Sin tarjeta
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-800 mt-16">
        <div className="max-w-4xl mx-auto px-4 py-8 text-center text-sm text-zinc-500">
          <p className="mb-2">
            ⚠️ Las apuestas conllevan riesgo. Juega responsablemente.
          </p>
          <p>
            INFERNO ENGINE no garantiza resultados. Solo proporcionamos análisis.
          </p>
        </div>
      </footer>
    </div>
  )
}
