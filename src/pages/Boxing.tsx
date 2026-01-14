import { useMemo } from 'react';
import { Shield, Brain, DollarSign, Flame } from 'lucide-react';
import { CombatReadCard } from '@/components/CombatReadCard';
import { MarketPickCard } from '@/components/MarketPickCard';
import { NoMarketMessage } from '@/components/NoMarketMessage';
import { generateBoxingPicks } from '@/data/mock-fights';

interface BoxingPageProps {
  adminMode: boolean;
}

export function BoxingPage({ adminMode }: BoxingPageProps) {
  const picks = useMemo(() => generateBoxingPicks(), []);

  // Separate combat reads (always shown) from market picks
  const combatReads = picks; // All picks have combat reads
  
  const marketPicks = useMemo(() => {
    return picks.filter(p => 
      p.valuePlay?.betAllowed && 
      (p.pickType === 'VALUE_PLAY' || p.pickType === 'KILL_SHOT')
    );
  }, [picks]);

  const killShots = marketPicks.filter(p => p.pickType === 'KILL_SHOT');
  const valuePlays = marketPicks.filter(p => p.pickType === 'VALUE_PLAY');

  const hasMarketPicks = marketPicks.length > 0;

  return (
    <div className="min-h-screen pb-12">
      {/* Hero Header */}
      <div className="relative border-b border-border bg-gradient-to-b from-muted/50 to-background">
        <div className="container py-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-lg bg-primary/10 ember-glow">
              <Shield className="w-10 h-10 text-primary" />
            </div>
            <div>
              <h1 className="font-display text-5xl tracking-wider">
                BOXING<span className="text-primary">/BOXEO</span>
              </h1>
              <p className="text-muted-foreground mt-1">
                Combat Intelligence Engine — Análisis completo
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Brain className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">{combatReads.length} Combat Reads</span>
            </div>
            {hasMarketPicks && (
              <>
                {valuePlays.length > 0 && (
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-success" />
                    <span className="text-success">{valuePlays.length} Value Play</span>
                  </div>
                )}
                {killShots.length > 0 && (
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-primary" />
                    <span className="text-primary">{killShots.length} Kill Shot</span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <div className="container mt-8">
        {/* Market Picks Section - Only if bettable */}
        {hasMarketPicks && (
          <section className="mb-12">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-primary/10">
                <DollarSign className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="font-display text-2xl tracking-wide">
                  💰 PICKS DE APUESTA
                </h2>
                <p className="text-sm text-muted-foreground">
                  Mercado con ventaja detectada
                </p>
              </div>
            </div>
            
            <div className="grid gap-6 md:grid-cols-2">
              {killShots.map((pick, idx) => (
                <MarketPickCard
                  key={pick.id}
                  pick={pick}
                  style={{ animationDelay: `${idx * 100}ms` } as React.CSSProperties}
                />
              ))}
              {valuePlays.slice(0, 1).map((pick, idx) => (
                <MarketPickCard
                  key={pick.id}
                  pick={pick}
                  style={{ animationDelay: `${(killShots.length + idx) * 100}ms` } as React.CSSProperties}
                />
              ))}
            </div>
          </section>
        )}

        {/* No Market Message */}
        {!hasMarketPicks && (
          <section className="mb-12">
            <NoMarketMessage combatReadCount={combatReads.length} />
          </section>
        )}

        {/* Combat Reads Section - Always shown */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-muted">
              <Brain className="w-6 h-6 text-muted-foreground" />
            </div>
            <div>
              <h2 className="font-display text-2xl tracking-wide">
                🧠 COMBAT READS
              </h2>
              <p className="text-sm text-muted-foreground">
                Análisis puro sin mercado — CIE
              </p>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            {combatReads.map((pick, idx) => (
              <CombatReadCard
                key={pick.id}
                pick={pick}
                style={{ animationDelay: `${idx * 100}ms` } as React.CSSProperties}
              />
            ))}
          </div>
        </section>

        {/* Admin Mode Info */}
        {adminMode && (
          <div className="mt-8 p-4 border border-primary/30 rounded-lg bg-primary/5">
            <p className="text-sm text-muted-foreground">
              <span className="text-primary font-semibold">MODO PERSONAL ACTIVO</span>
              {' '}— Viendo todos los combat reads sin gating. {combatReads.length} peleas analizadas.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
