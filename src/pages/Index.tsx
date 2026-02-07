import { Link } from 'react-router-dom';
import { Flame } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Index() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background to-background" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 blur-[120px]" />

      <div className="relative z-10 text-center max-w-2xl px-6 animate-fade-in">
        {/* Logo */}
        <div className="flex justify-center mb-10">
          <div className="relative">
            <Flame className="w-16 h-16 text-primary animate-pulse-ember" />
            <div className="absolute inset-0 blur-2xl bg-primary/30" />
          </div>
        </div>

        {/* Brand Name */}
        <h1 className="font-display text-7xl md:text-9xl tracking-wider mb-2 leading-none">
          INFERNO
        </h1>
        <p className="font-display text-3xl md:text-4xl tracking-widest text-muted-foreground mb-12">
          ENGINE
        </p>

        {/* Hero Message */}
        <blockquote className="mb-4">
          <p className="font-display text-2xl md:text-3xl tracking-wide text-foreground">
            "SI NO HAY VENTAJA, NO SE APUESTA."
          </p>
        </blockquote>
        <p className="text-sm text-muted-foreground mb-10">
          If there is no edge, we do not bet.
        </p>

        {/* Subtitle */}
        <p className="text-base text-muted-foreground mb-2 max-w-md mx-auto">
          Inferno Engine analiza el mercado y solo actúa cuando existe ventaja real.
        </p>
        <p className="text-xs text-muted-foreground/60 mb-12">
          Professional UFC market intelligence engine.
        </p>

        {/* CTA */}
        <Link to="/ufc">
          <Button size="lg" className="ember-glow text-lg px-12 py-6 font-display tracking-widest">
            ENTER ENGINE
          </Button>
        </Link>
      </div>

      {/* Footer */}
      <div className="absolute bottom-6 text-center">
        <p className="text-[10px] text-muted-foreground/40 tracking-widest uppercase">
          Combat Decision Engine · UFC
        </p>
      </div>
    </div>
  );
}
