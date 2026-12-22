import Link from 'next/link'
import { Header } from '@/components/Header'
import { createClient } from '@/lib/supabase/server'

const plans = [
  {
    name: 'FREE',
    price: '0€',
    period: '/mes',
    description: 'Para empezar',
    features: [
      '0-1 pick por día',
      'Solo picks VALUE',
      'Sin stake recomendado',
      'Historial limitado',
    ],
    notIncluded: [
      'Picks GODMODE',
      'Alertas',
      'Acceso anticipado',
    ],
    cta: 'Actual',
    ctaDisabled: true,
  },
  {
    name: 'PRO',
    price: '19€',
    period: '/mes',
    description: 'Para el apostador serio',
    features: [
      '1-3 picks por día',
      'VALUE + GODMODE',
      'Stake recomendado',
      'Historial completo',
      'Alertas email',
    ],
    notIncluded: [
      'Acceso anticipado',
      'Exportaciones',
    ],
    cta: 'Actualizar a PRO',
    ctaDisabled: false,
    popular: true,
    priceId: 'PRO',
  },
  {
    name: 'ELITE',
    price: '49€',
    period: '/mes',
    description: 'Cupo limitado',
    features: [
      '1-3 picks por día',
      'VALUE + GODMODE',
      'Stake recomendado',
      'Historial completo',
      'Alertas premium',
      'Acceso anticipado',
      'Exportaciones CSV',
    ],
    notIncluded: [],
    cta: 'Contactar',
    ctaDisabled: false,
    priceId: 'ELITE',
  },
]

export default async function PricingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div className="min-h-screen">
      <Header userEmail={user?.email} />

      <main className="max-w-5xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold mb-4">Planes</h1>
          <p className="text-zinc-400">
            Sin compromisos. Cancela cuando quieras.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`border rounded-lg p-6 ${
                plan.popular
                  ? 'border-orange-500/50 bg-orange-950/10'
                  : 'border-zinc-800 bg-zinc-900/30'
              }`}
            >
              {plan.popular && (
                <div className="text-center mb-4">
                  <span className="bg-orange-500/20 text-orange-400 text-xs font-mono px-3 py-1 rounded-full">
                    POPULAR
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <h2 className="text-xl font-bold text-white mb-1">{plan.name}</h2>
                <p className="text-sm text-zinc-500 mb-3">{plan.description}</p>
                <div className="flex items-baseline justify-center">
                  <span className="text-4xl font-bold text-white">{plan.price}</span>
                  <span className="text-zinc-500 ml-1">{plan.period}</span>
                </div>
              </div>

              <ul className="space-y-3 mb-6">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm">
                    <span className="text-emerald-500">✓</span>
                    <span className="text-zinc-300">{feature}</span>
                  </li>
                ))}
                {plan.notIncluded.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm">
                    <span className="text-zinc-600">✗</span>
                    <span className="text-zinc-500">{feature}</span>
                  </li>
                ))}
              </ul>

              {plan.ctaDisabled ? (
                <button
                  disabled
                  className="w-full py-3 rounded-lg text-sm font-medium bg-zinc-800 text-zinc-500 cursor-not-allowed"
                >
                  {plan.cta}
                </button>
              ) : plan.priceId ? (
                <form action="/api/checkout" method="POST">
                  <input type="hidden" name="priceId" value={plan.priceId} />
                  <button
                    type="submit"
                    className={`w-full py-3 rounded-lg text-sm font-medium transition-colors ${
                      plan.popular
                        ? 'bg-orange-600 hover:bg-orange-500 text-white'
                        : 'bg-zinc-800 hover:bg-zinc-700 text-white'
                    }`}
                  >
                    {plan.cta}
                  </button>
                </form>
              ) : (
                <Link
                  href="/contact"
                  className="block w-full py-3 rounded-lg text-sm font-medium bg-zinc-800 hover:bg-zinc-700 text-white text-center transition-colors"
                >
                  {plan.cta}
                </Link>
              )}
            </div>
          ))}
        </div>

        <div className="mt-12 text-center text-sm text-zinc-500">
          <p>
            ⚠️ Las apuestas conllevan riesgo. No garantizamos beneficios.
          </p>
        </div>
      </main>
    </div>
  )
}
