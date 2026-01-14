import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Brain,
  Target,
  Shield,
  Flame,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Fighter {
  id: string;
  name: string;
  record?: string | null;
  wins_total?: number;
  wins_ko?: number;
  wins_sub?: number;
  wins_dec?: number;
  losses_total?: number;
  losses_ko?: number;
  losses_sub?: number;
  losses_dec?: number;
  streak?: number;
  age?: number | null;
  stance?: string | null;
}

interface CIEFactors {
  momentum: number;
  victoryMethod: number;
  lossMethod: number;
  durability: number;
  styleMatchup: number;
  ageWear: number;
  totalScore: number;
}

interface CIEAnalysisPanelProps {
  fighter1: Fighter;
  fighter2: Fighter;
  f1Factors: CIEFactors;
  f2Factors: CIEFactors;
  f1Strengths: string[];
  f1Weaknesses: string[];
  f2Strengths: string[];
  f2Weaknesses: string[];
  predictedWinner: string;
  likelyFinish: string;
  reasoning: string[];
  dataConfidence: 'HIGH' | 'MEDIUM' | 'LOW';
  className?: string;
}

const factorLabels = {
  momentum: { label: 'Momentum / Racha', icon: TrendingUp },
  victoryMethod: { label: 'Método victoria', icon: Target },
  lossMethod: { label: 'Forma de derrota', icon: AlertTriangle },
  durability: { label: 'Durabilidad', icon: Shield },
  styleMatchup: { label: 'Estilo / Matchup', icon: Flame },
  ageWear: { label: 'Edad / Desgaste', icon: TrendingDown },
};

function FactorBar({ value, maxValue = 20 }: { value: number; maxValue?: number }) {
  const percentage = Math.min((value / maxValue) * 100, 100);

  // Menos invasivo: usamos una escala más suave, sin rojos agresivos por defecto
  const color =
    value >= 15
      ? 'bg-success'
      : value >= 10
        ? 'bg-warning'
        : 'bg-muted-foreground/40';

  return (
    <div className="h-1.5 bg-muted/40 rounded-full overflow-hidden">
      <div className={cn('h-full rounded-full', color)} style={{ width: `${percentage}%` }} />
    </div>
  );
}

function pct(part: number, total: number) {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}

function FighterAuditPanel({
  fighter,
  factors,
  strengths,
  weaknesses,
  isWinner,
}: {
  fighter: Fighter;
  factors: CIEFactors;
  strengths: string[];
  weaknesses: string[];
  isWinner: boolean;
}) {
  const wins = fighter.wins_total ?? 0;
  const losses = fighter.losses_total ?? 0;

  const koW = pct(fighter.wins_ko ?? 0, wins);
  const subW = pct(fighter.wins_sub ?? 0, wins);
  const decW = pct(fighter.wins_dec ?? 0, wins);

  const koL = pct(fighter.losses_ko ?? 0, losses);
  const subL = pct(fighter.losses_sub ?? 0, losses);
  const decL = pct(fighter.losses_dec ?? 0, losses);

  return (
    <div
      className={cn(
        'flex-1 rounded-lg border border-border bg-muted/10 p-3',
        isWinner && 'ring-1 ring-primary/25'
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <p className={cn('text-sm font-semibold leading-tight', isWinner && 'text-primary')}>
            {fighter.name}
          </p>
          <p className="text-xs text-muted-foreground">
            {fighter.record || 'Record N/D'}
            {fighter.stance ? ` · ${fighter.stance}` : ''}
            {fighter.age ? ` · ${fighter.age}a` : ''}
          </p>
          {typeof fighter.streak === 'number' && fighter.streak !== 0 && (
            <p className="text-xs text-muted-foreground mt-1">
              Racha: <span className={cn('font-medium', fighter.streak > 0 ? 'text-success' : 'text-destructive')}>
                {fighter.streak > 0 ? `W${fighter.streak}` : `L${Math.abs(fighter.streak)}`}
              </span>
            </p>
          )}
        </div>
        {isWinner ? (
          <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-primary/15 text-primary">
            PROYECCIÓN CIE
          </span>
        ) : (
          <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-muted/30 text-muted-foreground">
            NO PROYECTADO
          </span>
        )}
      </div>

      {/* Métodos */}
      <div className="grid gap-2 md:grid-cols-2 mb-3">
        <div className="rounded bg-background/40 p-2">
          <p className="text-[10px] font-medium text-muted-foreground mb-1">MÉTODO DE VICTORIA</p>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <div className="text-sm font-bold text-destructive">{koW}%</div>
              <div className="text-[10px] text-muted-foreground">KO</div>
            </div>
            <div>
              <div className="text-sm font-bold text-accent">{subW}%</div>
              <div className="text-[10px] text-muted-foreground">SUB</div>
            </div>
            <div>
              <div className="text-sm font-bold text-muted-foreground">{decW}%</div>
              <div className="text-[10px] text-muted-foreground">DEC</div>
            </div>
          </div>
        </div>

        <div className="rounded bg-background/40 p-2">
          <p className="text-[10px] font-medium text-muted-foreground mb-1">FORMA DE DERROTA</p>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <div className="text-sm font-bold text-destructive">{koL}%</div>
              <div className="text-[10px] text-muted-foreground">KO</div>
            </div>
            <div>
              <div className="text-sm font-bold text-accent">{subL}%</div>
              <div className="text-[10px] text-muted-foreground">SUB</div>
            </div>
            <div>
              <div className="text-sm font-bold text-muted-foreground">{decL}%</div>
              <div className="text-[10px] text-muted-foreground">DEC</div>
            </div>
          </div>
        </div>
      </div>

      {/* Factores (auditable) */}
      <div className="space-y-2">
        <p className="text-[10px] font-medium text-muted-foreground">FACTORES CIE (0–20)</p>
        {Object.entries(factorLabels).map(([key, { label, icon: Icon }]) => {
          const value = factors[key as keyof typeof factorLabels];
          return (
            <div key={key} className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5">
                  <Icon className="w-3 h-3 text-muted-foreground" />
                  <span className="text-foreground/90">{label}</span>
                </div>
                <span className="font-mono text-muted-foreground">{value}/20</span>
              </div>
              <FactorBar value={value} />
            </div>
          );
        })}
      </div>

      {/* Score total */}
      <div className="mt-3 flex items-center justify-between rounded bg-muted/20 px-2 py-1.5">
        <span className="text-xs font-medium text-muted-foreground">SCORE TOTAL</span>
        <span className={cn('text-base font-bold tabular-nums', isWinner ? 'text-primary' : 'text-muted-foreground')}>
          {factors.totalScore}/120
        </span>
      </div>

      {/* Ventajas / Debilidades */}
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <div>
          <p className="text-[10px] font-medium text-success mb-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> VENTAJAS
          </p>
          <ul className="space-y-1">
            {(strengths.length ? strengths : ['Sin datos']).map((s, i) => (
              <li key={i} className="text-[11px] text-muted-foreground leading-snug flex gap-1.5">
                <span className="text-success">+</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[10px] font-medium text-destructive mb-1 flex items-center gap-1">
            <XCircle className="w-3 h-3" /> DEBILIDADES
          </p>
          <ul className="space-y-1">
            {(weaknesses.length ? weaknesses : ['Sin datos']).map((w, i) => (
              <li key={i} className="text-[11px] text-muted-foreground leading-snug flex gap-1.5">
                <span className="text-destructive">−</span>
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function CIEAnalysisPanel({
  fighter1,
  fighter2,
  f1Factors,
  f2Factors,
  f1Strengths,
  f1Weaknesses,
  f2Strengths,
  f2Weaknesses,
  predictedWinner,
  likelyFinish,
  reasoning,
  dataConfidence,
  className,
}: CIEAnalysisPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const isF1Winner = predictedWinner === fighter1.name;

  const confidenceChip = {
    HIGH: { label: 'Datos: altos', className: 'bg-success/15 text-success' },
    MEDIUM: { label: 'Datos: medios', className: 'bg-warning/15 text-warning' },
    LOW: { label: 'Datos: bajos', className: 'bg-muted/30 text-muted-foreground' },
  }[dataConfidence];

  return (
    <div className={cn('rounded-lg border border-border overflow-hidden bg-card', className)}>
      {/* Header - pinchable */}
      <button
        onClick={() => setIsExpanded(v => !v)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 bg-muted/20 hover:bg-muted/30 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded bg-primary/10">
            <Brain className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-[10px] tracking-wide text-muted-foreground">
              ANÁLISIS DE LUCHADORES (CIE)
            </p>
            <p className="text-sm font-semibold">🧠 Ver análisis de combate</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className={cn('px-2 py-1 rounded text-[10px] font-medium', confidenceChip.className)}>
            {confidenceChip.label}
          </span>
          <div className="hidden md:block text-right">
            <p className="text-xs text-muted-foreground">Ganador CIE</p>
            <p className="text-xs font-medium">{predictedWinner}</p>
          </div>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="p-4 border-t border-border bg-background">
          {/* Comparativa */}
          <div className="flex flex-col xl:flex-row gap-4 mb-4">
            <FighterAuditPanel
              fighter={fighter1}
              factors={f1Factors}
              strengths={f1Strengths}
              weaknesses={f1Weaknesses}
              isWinner={isF1Winner}
            />
            <FighterAuditPanel
              fighter={fighter2}
              factors={f2Factors}
              strengths={f2Strengths}
              weaknesses={f2Weaknesses}
              isWinner={!isF1Winner}
            />
          </div>

          {/* Conclusión (separada) */}
          <div className="rounded-lg border border-border bg-muted/10 p-3">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-primary" />
              <h4 className="text-sm font-semibold">Conclusión automática del combate (CIE)</h4>
            </div>

            <div className="grid gap-3 md:grid-cols-2 mb-2">
              <div>
                <p className="text-xs text-muted-foreground">Ganador proyectado</p>
                <p className="text-lg font-bold text-primary">{predictedWinner}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Finalización probable</p>
                <p className="text-lg font-bold">{likelyFinish}</p>
              </div>
            </div>

            <div>
              <p className="text-xs text-muted-foreground mb-2">Razonamiento (auditable)</p>
              <ul className="space-y-1">
                {(reasoning.length ? reasoning : ['Sin razonamiento disponible']).map((r, i) => (
                  <li key={i} className="text-sm text-foreground flex items-start gap-2">
                    <span className="text-primary">•</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="text-[10px] text-muted-foreground/70 mt-3 text-center">
            CIE (sin cuotas, sin EV, sin mercado) · v1.0
          </p>
        </div>
      )}
    </div>
  );
}
