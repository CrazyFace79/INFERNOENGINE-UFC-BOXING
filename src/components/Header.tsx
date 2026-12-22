'use client'

import Link from 'next/link'
import { SubscriptionPlan } from '@/types'

interface HeaderProps {
  userPlan?: SubscriptionPlan
  userEmail?: string | null
}

export function Header({ userPlan, userEmail }: HeaderProps) {
  return (
    <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <span className="text-orange-500 text-2xl">🔥</span>
          <span className="font-mono font-bold text-lg">
            INFERNO<span className="text-orange-500">ENGINE</span>
          </span>
          {userPlan && userPlan !== 'FREE' && (
            <span className={`ml-2 px-2 py-0.5 rounded text-xs font-mono ${
              userPlan === 'ELITE'
                ? 'bg-amber-500/20 text-amber-400'
                : 'bg-orange-500/20 text-orange-400'
            }`}>
              {userPlan}
            </span>
          )}
        </Link>

        {/* Nav */}
        <nav className="flex items-center gap-6">
          <Link
            href="/picks"
            className="text-sm text-zinc-400 hover:text-white transition-colors"
          >
            Picks
          </Link>
          <Link
            href="/history"
            className="text-sm text-zinc-400 hover:text-white transition-colors"
          >
            Historial
          </Link>

          {userEmail ? (
            <div className="flex items-center gap-4">
              <Link
                href="/settings"
                className="text-sm text-zinc-400 hover:text-white transition-colors"
              >
                Ajustes
              </Link>
              <form action="/auth/signout" method="post">
                <button
                  type="submit"
                  className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  Salir
                </button>
              </form>
            </div>
          ) : (
            <Link
              href="/login"
              className="bg-orange-600 hover:bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              Entrar
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
