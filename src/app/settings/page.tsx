import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { createClient } from '@/lib/supabase/server'
import { PLAN_LIMITS, type SubscriptionPlan } from '@/types'

async function getSubscription(supabase: Awaited<ReturnType<typeof createClient>>, userId: string) {
  const { data } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .single()

  return data
}

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const subscription = await getSubscription(supabase, user.id)
  const userPlan = (subscription?.plan || 'FREE') as SubscriptionPlan
  const limits = PLAN_LIMITS[userPlan]

  return (
    <div className="min-h-screen">
      <Header userPlan={userPlan} userEmail={user.email} />

      <main className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-8">Ajustes</h1>

        {/* Account */}
        <section className="mb-8">
          <h2 className="text-lg font-semibold mb-4 text-zinc-300">Cuenta</h2>
          <div className="border border-zinc-800 rounded-lg p-4 bg-zinc-900/30">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-zinc-500">Email</div>
                <div className="text-white">{user.email}</div>
              </div>
            </div>
          </div>
        </section>

        {/* Subscription */}
        <section className="mb-8">
          <h2 className="text-lg font-semibold mb-4 text-zinc-300">Suscripción</h2>
          <div className="border border-zinc-800 rounded-lg p-4 bg-zinc-900/30">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-sm text-zinc-500">Plan actual</div>
                <div className="flex items-center gap-2">
                  <span className="text-white font-semibold">{userPlan}</span>
                  {userPlan !== 'FREE' && (
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      subscription?.status === 'active'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      {subscription?.status}
                    </span>
                  )}
                </div>
              </div>
              {userPlan === 'FREE' && (
                <Link
                  href="/pricing"
                  className="bg-orange-600 hover:bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  Actualizar
                </Link>
              )}
            </div>

            {/* Plan Features */}
            <div className="border-t border-zinc-800 pt-4">
              <div className="text-xs text-zinc-500 mb-2">Incluye:</div>
              <ul className="text-sm text-zinc-400 space-y-1">
                <li>• {limits.maxPicksPerDay} picks/día máximo</li>
                <li>• {limits.showGodmode ? 'VALUE + GODMODE' : 'Solo VALUE'}</li>
                <li>• {limits.showStake ? 'Stakes visibles' : 'Sin stakes'}</li>
                <li>• {limits.fullHistory ? 'Historial completo' : 'Historial limitado'}</li>
                {limits.alerts && <li>• Alertas</li>}
                {limits.earlyAccess && <li>• Acceso anticipado</li>}
                {limits.exports && <li>• Exportaciones</li>}
              </ul>
            </div>

            {/* Manage Subscription */}
            {userPlan !== 'FREE' && subscription?.stripe_customer_id && (
              <div className="border-t border-zinc-800 pt-4 mt-4">
                <form action="/api/portal" method="POST">
                  <button
                    type="submit"
                    className="text-sm text-orange-400 hover:text-orange-300 transition-colors"
                  >
                    Gestionar suscripción →
                  </button>
                </form>
              </div>
            )}
          </div>
        </section>

        {/* Danger Zone */}
        <section>
          <h2 className="text-lg font-semibold mb-4 text-red-400">Zona de peligro</h2>
          <div className="border border-red-500/30 rounded-lg p-4 bg-red-950/10">
            <p className="text-sm text-zinc-400 mb-4">
              Una vez eliminada tu cuenta, no hay vuelta atrás.
            </p>
            <button
              className="text-sm text-red-400 hover:text-red-300 transition-colors"
              disabled
            >
              Eliminar cuenta (próximamente)
            </button>
          </div>
        </section>
      </main>
    </div>
  )
}
