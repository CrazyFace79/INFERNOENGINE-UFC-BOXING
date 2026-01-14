import { Link } from 'react-router-dom';
import { Flame, Swords, Shield, Brain, DollarSign, Target, TrendingUp, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Index() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-primary/5 blur-3xl" />

        <div className="container relative py-20 lg:py-32">
          <div className="max-w-3xl mx-auto text-center">
            {/* Logo */}
            <div className="flex justify-center mb-8">
              <div className="relative">
                <Flame className="w-20 h-20 text-primary animate-pulse-ember" />
                <div className="absolute inset-0 blur-2xl bg-primary/40" />
              </div>
            </div>

            <h1 className="font-display text-6xl md:text-8xl tracking-wider mb-6">
              INFERNO<span className="text-primary">ENGINE</span>
            </h1>

            <p className="text-xl text-muted-foreground mb-4 font-light">
              Dual Dominance Mode
            </p>

            <p className="text-lg text-muted-foreground/80 mb-10 max-w-xl mx-auto">
              Sistema de predicción de combate para <span className="text-foreground font-medium">UFC</span> y <span className="text-foreground font-medium">Boxeo</span>.
              <br />
              <span className="text-primary">Inteligencia primero. Mercado después.</span>
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/ufc">
                <Button size="lg" className="w-full sm:w-auto ember-glow text-lg px-8">
                  <Swords className="w-5 h-5 mr-2" />
                  UFC / MMA
                </Button>
              </Link>
              <Link to="/boxing">
                <Button size="lg" variant="secondary" className="w-full sm:w-auto text-lg px-8">
                  <Shield className="w-5 h-5 mr-2" />
                  BOXING
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Engine Architecture Section */}
      <section className="py-16 border-b border-border">
        <div className="container">
          <h2 className="font-display text-4xl text-center tracking-wide mb-12">
            ARQUITECTURA <span className="text-primary">DUAL</span>
          </h2>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* CIE Card */}
            <div className="card-inferno rounded-xl p-6 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-combat-read/10 rounded-full blur-3xl" />
              <div className="relative">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 rounded-lg bg-combat-read/20">
                    <Brain className="w-6 h-6 text-combat-read" />
                  </div>
                  <h3 className="font-display text-2xl tracking-wide">CAPA 1 — CIE</h3>
                </div>
                <p className="font-mono text-sm text-primary mb-3">Combat Intelligence Engine</p>
                <p className="text-muted-foreground mb-4">
                  Decide <span className="text-foreground font-medium">QUIÉN debería ganar</span>
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-success" />
                    NO usa cuotas
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-success" />
                    NO usa EV
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-success" />
                    Funciona sin mercado
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-success" />
                    Se ejecuta SIEMPRE
                  </li>
                </ul>
              </div>
            </div>

            {/* Market Engine Card */}
            <div className="card-inferno rounded-xl p-6 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-combat-value/10 rounded-full blur-3xl" />
              <div className="relative">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 rounded-lg bg-combat-value/20">
                    <DollarSign className="w-6 h-6 text-combat-value" />
                  </div>
                  <h3 className="font-display text-2xl tracking-wide">CAPA 2 — MVE</h3>
                </div>
                <p className="font-mono text-sm text-primary mb-3">Market Value Engine</p>
                <p className="text-muted-foreground mb-4">
                  Decide <span className="text-foreground font-medium">SI merece la pena apostar</span>
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-warning" />
                    Usa cuotas, EV, Edge, Kelly
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-warning" />
                    Puede bloquear apuestas
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                    NUNCA cambia el ganador del CIE
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-warning" />
                    Solo si combat_score ≥ 60
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pick Types Section */}
      <section className="py-16">
        <div className="container">
          <h2 className="font-display text-4xl text-center tracking-wide mb-12">
            TIPOS DE <span className="text-primary">PICKS</span>
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
            {/* Combat Read */}
            <div className="p-5 rounded-lg bg-muted/30 border border-border hover:border-combat-read/50 transition-colors">
              <div className="flex items-center gap-2 mb-3">
                <Brain className="w-5 h-5 text-combat-read" />
                <span className="font-display text-lg">COMBAT READ</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Solo análisis CIE. Sin mercado disponible o sin evaluar.
              </p>
            </div>

            {/* Value Play */}
            <div className="p-5 rounded-lg bg-muted/30 border border-border hover:border-combat-value/50 transition-colors">
              <div className="flex items-center gap-2 mb-3">
                <DollarSign className="w-5 h-5 text-combat-value" />
                <span className="font-display text-lg">VALUE PLAY</span>
              </div>
              <p className="text-sm text-muted-foreground">
                CIE + EV validado. Apuesta estándar con valor.
              </p>
            </div>

            {/* Kill Shot */}
            <div className="p-5 rounded-lg bg-muted/30 border border-border hover:border-combat-kill/50 transition-colors group">
              <div className="flex items-center gap-2 mb-3">
                <Flame className="w-5 h-5 text-combat-kill group-hover:animate-pulse-ember" />
                <span className="font-display text-lg">KILL SHOT</span>
              </div>
              <p className="text-sm text-muted-foreground">
                CIE ≥ 75 + EV ≥ 8%. Máxima convicción.
              </p>
            </div>

            {/* Skip */}
            <div className="p-5 rounded-lg bg-muted/30 border border-border hover:border-combat-skip/50 transition-colors">
              <div className="flex items-center gap-2 mb-3">
                <Target className="w-5 h-5 text-combat-skip" />
                <span className="font-display text-lg">SKIP</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Mercado bloqueado. No cumple requisitos mínimos.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Footer */}
      <section className="py-12 border-t border-border bg-muted/20">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto text-center">
            <div>
              <div className="flex justify-center mb-2">
                <TrendingUp className="w-6 h-6 text-primary" />
              </div>
              <p className="font-mono text-2xl font-bold">2</p>
              <p className="text-sm text-muted-foreground">Deportes</p>
            </div>
            <div>
              <div className="flex justify-center mb-2">
                <Brain className="w-6 h-6 text-combat-read" />
              </div>
              <p className="font-mono text-2xl font-bold">6</p>
              <p className="text-sm text-muted-foreground">Factores CIE</p>
            </div>
            <div>
              <div className="flex justify-center mb-2">
                <BarChart3 className="w-6 h-6 text-combat-value" />
              </div>
              <p className="font-mono text-2xl font-bold">5</p>
              <p className="text-sm text-muted-foreground">Criterios MVE</p>
            </div>
            <div>
              <div className="flex justify-center mb-2">
                <Flame className="w-6 h-6 text-combat-kill" />
              </div>
              <p className="font-mono text-2xl font-bold">∞</p>
              <p className="text-sm text-muted-foreground">Potencial</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
