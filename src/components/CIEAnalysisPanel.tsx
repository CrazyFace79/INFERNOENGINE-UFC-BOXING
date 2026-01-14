import { useState } from 'react';
import { ChevronDown, ChevronUp, Brain, Target, Shield, Flame, TrendingUp, TrendingDown, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Fighter {
  id: string;
  name: string;
  record?: string;
  wins_total?: number;
  wins_ko?: number;
  wins_sub?: number;
  wins_dec?: number;
  losses_total?: number;
  losses_ko?: number;
  streak?: number;
  age?: number;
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
  momentum: { label: 'Momentum', icon: TrendingUp, desc: 'Racha reciente' },
  victoryMethod: { label: 'Método Victoria', icon: Target, desc: '% KO/SUB/DEC' },
  lossMethod: { label: 'Forma Derrota', icon: AlertTriangle, desc: 'Cómo pierde' },
  durability: { label: 'Durabilidad', icon: Shield, desc: 'Resistencia al daño' },
  styleMatchup: { label: 'Matchup Estilo', icon: Flame, desc: 'Ventaja táctica' },
  ageWear: { label: 'Edad/Desgaste', icon: TrendingDown, desc: 'Factor físico' },
};

function FactorBar({ value, maxValue = 20, color }: { value: number; maxValue?: number; color: string }) {
  const percentage = Math.min((value / maxValue) * 100, 100);
  return (
    <div className="h-2 bg-muted rounded-full overflow-hidden">
      <div 
        className={cn("h-full rounded-full transition-all", color)}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

function FighterFactorsPanel({ 
  fighter, 
  factors, 
  strengths, 
  weaknesses,
  isWinner 
}: { 
  fighter: Fighter; 
  factors: CIEFactors;
  strengths: string[];
  weaknesses: string[];
  isWinner: boolean;
}) {
  const koRate = fighter.wins_total ? Math.round((fighter.wins_ko || 0) / fighter.wins_total * 100) : 0;
  const subRate = fighter.wins_total ? Math.round((fighter.wins_sub || 0) / fighter.wins_total * 100) : 0;
  const decRate = fighter.wins_total ? Math.round((fighter.wins_dec || 0) / fighter.wins_total * 100) : 0;

  return (
    <div className={cn(
      "flex-1 p-4 rounded-lg border",
      isWinner ? "bg-primary/5 border-primary/30" : "bg-muted/30 border-border"
    )}>
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className={cn(
          "w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold",
          isWinner ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
        )}>
          {fighter.name.charAt(0)}
        </div>
        <div>
          <h4 className="font-semibold">{fighter.name}</h4>
          <p className="text-xs text-muted-foreground">{fighter.record || 'Record desconocido'}</p>
        </div>
        {isWinner && (
          <span className="ml-auto px-2 py-0.5 text-xs font-medium bg-primary/20 text-primary rounded">
            PROYECCIÓN CIE
          </span>
        )}
      </div>

      {/* Victory Method Breakdown */}
      <div className="mb-4 p-3 bg-background/50 rounded-lg">
        <p className="text-xs font-medium text-muted-foreground mb-2">MÉTODO DE VICTORIA</p>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="text-lg font-bold text-destructive">{koRate}%</div>
            <div className="text-xs text-muted-foreground">KO/TKO</div>
          </div>
          <div>
            <div className="text-lg font-bold text-blue-500">{subRate}%</div>
            <div className="text-xs text-muted-foreground">SUB</div>
          </div>
          <div>
            <div className="text-lg font-bold text-muted-foreground">{decRate}%</div>
            <div className="text-xs text-muted-foreground">DEC</div>
          </div>
        </div>
      </div>

      {/* CIE Factors */}
      <div className="space-y-3 mb-4">
        <p className="text-xs font-medium text-muted-foreground">FACTORES CIE</p>
        {Object.entries(factorLabels).map(([key, { label, icon: Icon, desc }]) => {
          const value = factors[key as keyof typeof factorLabels];
          return (
            <div key={key} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <Icon className="w-3 h-3 text-muted-foreground" />
                  <span>{label}</span>
                </div>
                <span className="font-mono font-medium">{value}/20</span>
              </div>
              <FactorBar 
                value={value} 
                color={value >= 15 ? 'bg-success' : value >= 10 ? 'bg-warning' : 'bg-destructive'} 
              />
            </div>
          );
        })}
      </div>

      {/* Total Score */}
      <div className="flex items-center justify-between p-2 bg-muted/50 rounded mb-4">
        <span className="text-sm font-medium">SCORE TOTAL</span>
        <span className={cn(
          "text-xl font-bold",
          isWinner ? "text-primary" : "text-muted-foreground"
        )}>
          {factors.totalScore}/120
        </span>
      </div>

      {/* Strengths */}
      <div className="mb-3">
        <p className="text-xs font-medium text-success mb-2 flex items-center gap-1">
          <CheckCircle2 className="w-3 h-3" /> FORTALEZAS
        </p>
        <ul className="space-y-1">
          {strengths.map((s, i) => (
            <li key={i} className="text-xs text-muted-foreground flex items-start gap-1">
              <span className="text-success">+</span> {s}
            </li>
          ))}
        </ul>
      </div>

      {/* Weaknesses */}
      <div>
        <p className="text-xs font-medium text-destructive mb-2 flex items-center gap-1">
          <AlertTriangle className="w-3 h-3" /> DEBILIDADES
        </p>
        <ul className="space-y-1">
          {weaknesses.map((w, i) => (
            <li key={i} className="text-xs text-muted-foreground flex items-start gap-1">
              <span className="text-destructive">−</span> {w}
            </li>
          ))}
        </ul>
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

  const confidenceColors = {
    HIGH: 'bg-success text-success-foreground',
    MEDIUM: 'bg-warning text-warning-foreground', 
    LOW: 'bg-destructive/20 text-destructive',
  };

  const confidenceLabels = {
    HIGH: '🟢 REAL DATA',
    MEDIUM: '🟡 PARTIAL DATA',
    LOW: '🔴 INSUFFICIENT DATA',
  };

  return (
    <div className={cn("border border-border rounded-lg overflow-hidden", className)}>
      {/* Header - Always visible, clickable */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 bg-muted/30 hover:bg-muted/50 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Brain className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-sm">🧠 VER ANÁLISIS DE COMBATE (CIE)</h3>
            <p className="text-xs text-muted-foreground">
              Comparativa completa · Factor por factor · Auditable
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={cn("px-2 py-1 rounded text-xs font-medium", confidenceColors[dataConfidence])}>
            {confidenceLabels[dataConfidence]}
          </span>
          {isExpanded ? (
            <ChevronUp className="w-5 h-5 text-muted-foreground" />
          ) : (
            <ChevronDown className="w-5 h-5 text-muted-foreground" />
          )}
        </div>
      </button>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="p-4 border-t border-border bg-background">
          {/* Side by Side Comparison */}
          <div className="flex gap-4 mb-6">
            <FighterFactorsPanel
              fighter={fighter1}
              factors={f1Factors}
              strengths={f1Strengths}
              weaknesses={f1Weaknesses}
              isWinner={isF1Winner}
            />
            <FighterFactorsPanel
              fighter={fighter2}
              factors={f2Factors}
              strengths={f2Strengths}
              weaknesses={f2Weaknesses}
              isWinner={!isF1Winner}
            />
          </div>

          {/* CIE Conclusion */}
          <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <Target className="w-4 h-4 text-primary" />
              CONCLUSIÓN DEL CIE
            </h4>
            <div className="grid grid-cols-2 gap-4 mb-3">
              <div>
                <p className="text-xs text-muted-foreground">GANADOR PROYECTADO</p>
                <p className="text-lg font-bold text-primary">{predictedWinner}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">FINALIZACIÓN PROBABLE</p>
                <p className="text-lg font-bold">{likelyFinish}</p>
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-2">RAZONAMIENTO</p>
              <ul className="space-y-1">
                {reasoning.map((r, i) => (
                  <li key={i} className="text-sm text-foreground flex items-start gap-2">
                    <span className="text-primary">•</span> {r}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Disclaimer */}
          <p className="text-xs text-muted-foreground mt-4 text-center">
            Análisis puro basado en datos históricos · Sin considerar mercado ni cuotas · CIE v1.0
          </p>
        </div>
      )}
    </div>
  );
}
