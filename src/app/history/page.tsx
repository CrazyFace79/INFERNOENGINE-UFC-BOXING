import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { createClient } from '@/lib/supabase/server'
import { PLAN_LIMITS, type SubscriptionPlan } from '@/types'
import { formatDate, formatPercentage, formatOdds } from '@/lib/utils'

async function getUserPlan(supabase: Awaited<ReturnType<typeof createClient>>, userId: string): Promise<SubscriptionPlan> {
  const { data } = await supabase
    .from('subscriptions')
    .select('plan, status')
    .eq('user_id', userId)
    .eq('status', 'active')
    .single()

  if (!data) return 'FREE'
  return data.plan as SubscriptionPlan
}

export default async function HistoryPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const userPlan = await getUserPlan(supabase, user.id)
  const limits = PLAN_LIMITS[userPlan]

  // FREE users get limited history
  if (!limits.fullHistory) {
    return (
      <div className="min-h-screen">
        <Header userPlan={userPlan} userEmail={user.email} />

        <main className="max-w-4xl mx-auto px-4 py-16">
          <div className="text-center">
            <div className="text-4xl mb-4">🔒</div>
            <h1 className="text-2xl font-bold mb-4">Historial Completo</h1>
            <p className="text-zinc-400 mb-6">
              Accede al historial completo de picks con el plan PRO
            </p>
            <Link
              href="/pricing"
              className="inline-block bg-orange-600 hover:bg-orange-500 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              Ver Planes
            </Link>
          </div>
        </main>
      </div>
    )
  }

  // Fetch history
  const { data: history } = await supabase
    .from('pick_history')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50)

  return (
    <div className="min-h-screen">
      <Header userPlan={userPlan} userEmail={user.email} />

      <main className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Historial de Picks</h1>

        {!history || history.length === 0 ? (
          <div className="border border-zinc-800 rounded-lg p-8 bg-zinc-900/30 text-center">
            <p className="text-zinc-400">
              No hay picks en el historial todavía.
            </p>
          </div>
        ) : (
          <div className="border border-zinc-800 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-zinc-900">
                <tr className="text-left text-xs text-zinc-500 uppercase">
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Fighter</th>
                  <th className="px-4 py-3">Tipo</th>
                  <th className="px-4 py-3">Odds</th>
                  <th className="px-4 py-3">EV</th>
                  <th className="px-4 py-3">Resultado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {history.map((pick) => (
                  <tr key={pick.id} className="text-sm">
                    <td className="px-4 py-3 text-zinc-400">
                      {formatDate(pick.event_date)}
                    </td>
                    <td className="px-4 py-3 text-white">
                      {pick.fighter}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-mono ${
                        pick.pick_type === 'GODMODE'
                          ? 'bg-orange-500/20 text-orange-400'
                          : 'bg-emerald-500/20 text-emerald-400'
                      }`}>
                        {pick.pick_type}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-zinc-300">
                      {formatOdds(pick.odds)}
                    </td>
                    <td className="px-4 py-3 font-mono text-emerald-400">
                      +{formatPercentage(pick.ev)}
                    </td>
                    <td className="px-4 py-3">
                      {pick.result === 'WIN' && (
                        <span className="text-emerald-400">✓ WIN</span>
                      )}
                      {pick.result === 'LOSS' && (
                        <span className="text-red-400">✗ LOSS</span>
                      )}
                      {pick.result === 'PUSH' && (
                        <span className="text-zinc-400">— PUSH</span>
                      )}
                      {!pick.result && (
                        <span className="text-zinc-500">Pendiente</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}
