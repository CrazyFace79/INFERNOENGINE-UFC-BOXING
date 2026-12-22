import { redirect } from 'next/navigation'
import { Header } from '@/components/Header'
import { EngineStatusBanner } from '@/components/EngineStatusBanner'
import { PickCard } from '@/components/PickCard'
import { NoPicksMessage } from '@/components/NoPicksMessage'
import { createClient } from '@/lib/supabase/server'
import { processAllFights, getEngineStatus } from '@/lib/engine'
import { PLAN_LIMITS, type SubscriptionPlan, type RawFight } from '@/types'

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

async function getTodayFights(supabase: Awaited<ReturnType<typeof createClient>>): Promise<RawFight[]> {
  const today = new Date().toISOString().split('T')[0]

  const { data, error } = await supabase
    .from('fights')
    .select('*')
    .gte('event_date', today)
    .order('event_date', { ascending: true })

  if (error || !data) return []

  return data.map(fight => ({
    id: fight.id,
    eventId: fight.event_id,
    eventName: fight.event_name,
    eventDate: fight.event_date,
    sport: fight.sport,
    fighterA: fight.fighter_a,
    fighterB: fight.fighter_b,
    odds: fight.odds,
    modelProb: fight.model_prob,
    bookmaker: fight.bookmaker,
    updatedAt: fight.updated_at,
  }))
}

export default async function PicksPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const userPlan = await getUserPlan(supabase, user.id)
  const limits = PLAN_LIMITS[userPlan]
  const fights = await getTodayFights(supabase)

  // Process through engine
  let picks = processAllFights(fights)

  // Apply plan limits
  // FREE: only VALUE picks, max 1
  // PRO/ELITE: VALUE + GODMODE, max 3
  if (!limits.showGodmode) {
    picks = picks.filter(p => p.pickType === 'VALUE')
  }
  picks = picks.slice(0, limits.maxPicksPerDay)

  const engineStatus = getEngineStatus(picks)

  return (
    <div className="min-h-screen">
      <Header userPlan={userPlan} userEmail={user.email} />

      <main className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Picks de Hoy</h1>

        {/* Engine Status Banner */}
        <div className="mb-8">
          <EngineStatusBanner status={engineStatus} />
        </div>

        {/* Picks or No Picks Message */}
        {picks.length === 0 ? (
          <NoPicksMessage />
        ) : (
          <div className="grid gap-4">
            {picks.map(pick => (
              <PickCard
                key={pick.fightId}
                pick={pick}
                userPlan={userPlan}
              />
            ))}
          </div>
        )}

        {/* Upgrade CTA for FREE users */}
        {userPlan === 'FREE' && picks.length > 0 && (
          <div className="mt-8 border border-orange-500/30 rounded-lg p-6 bg-orange-950/20 text-center">
            <h3 className="font-semibold text-white mb-2">
              ¿Quieres más?
            </h3>
            <p className="text-sm text-zinc-400 mb-4">
              PRO: Hasta 3 picks/día • GODMODE • Stakes • Historial completo
            </p>
            <a
              href="/pricing"
              className="inline-block bg-orange-600 hover:bg-orange-500 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              Ver Planes
            </a>
          </div>
        )}
      </main>
    </div>
  )
}
