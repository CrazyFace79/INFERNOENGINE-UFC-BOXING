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
  momentum: { label: 'Momentum', icon: TrendingUp },
  victoryMethod: { label: 'Victoria', icon: Target },
  lossMethod: { label: 'Derrota', icon: AlertTriangle },
  durability: { label: 'Durabilidad', icon: Shield },
  styleMatchup: { label: 'Matchup', icon: Flame },
  ageWear: { label: 'Desgaste', icon: TrendingDown },
};

function MiniBar({ value, maxValue = 20 }: { value: number; maxValue?: number }) {
  const percentage = Math.min((value / maxValue) * 100, 100);
  const color = value >= 15 ? 'bg-success' : value >= 10 ? 'bg-warning' : 'bg-muted-foreground/50';
  return (
    <div className="h-1 w-full bg-muted/50 rounded-full overflow-hidden">
      <div className={cn("h-full rounded-full", color)} style={{ width: `${percentage}%` }} />
    </div>
  );
}

function CompactFighterCard({ 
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

  return (
    <div className={cn(
      "flex-1 p-3 rounded-lg",
      isWinner ? "bg-primary/5 ring-1 ring-primary/30" : "bg-muted/20"
    )}>
      {/* Name + Score */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className={cn(
            "text-sm font-semibold truncate max-w-[140px]",
            isWinner && "text-primary"
          )}>
            {fighter.name}
          </span>
          {isWinner && (
            <span className="px-1.5 py-0.5 text-[10px] font-medium bg-primary/20 text-primary rounded">
              CIE
            </span>
          )}
        </div>
        <span className={cn(
          "text-lg font-bold tabular-nums",
          isWinner ? "text-primary" : "text-muted-foreground"
        )}>
          {factors.totalScore}
        </span>
      </div>

      {/* Victory Method Mini */}
      <div className="flex gap-3 text-[10px] mb-3">
        <div className="text-center">
          <span className="font-bold text-destructive">{koRate}%</span>
          <span className="text-muted-foreground ml-0.5">KO</span>
        </div>
        <div className="text-center">
          <span className="font-bold text-blue-400">{subRate}%</span>
          <span className="text-muted-foreground ml-0.5">SUB</span>
        </div>
        {fighter.streak !== undefined && fighter.streak !== 0 && (
          <div className="text-center">
            <span className={cn("font-bold", fighter.streak > 0 ? "text-success" : "text-destructive")}>
              {fighter.streak > 0 ? `W${fighter.streak}` : `L${Math.abs(fighter.streak)}`}
            </span>
          </div>
        )}
      </div>

      {/* Factor Bars */}
      <div className="space-y-1.5">
        {Object.entries(factorLabels).map(([key, { label }]) => {
          const value = factors[key as keyof typeof factorLabels];
          return (
            <div key={key} className="flex items-center gap-2">
              <span className="text-[10px] text-muted-foreground w-16 truncate">{label}</span>
              <div className="flex-1">
                <MiniBar value={value} />
              </div>
              <span className="text-[10px] font-mono text-muted-foreground w-4 text-right">{value}</span>
            </div>
          );
        })}
      </div>

      {/* Strengths/Weaknesses compact */}
      {(strengths.length > 0 || weaknesses.length > 0) && (
        <div className="mt-3 pt-2 border-t border-border/50 space-y-1">
          {strengths.slice(0, 2).map((s, i) => (
            <p key={i} className="text-[10px] text-success/80 truncate">+ {s}</p>
          ))}
          {weaknesses.slice(0, 1).map((w, i) => (
            <p key={i} className="text-[10px] text-destructive/80 truncate">− {w}</p>
          ))}
        </div>
      )}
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
    HIGH: 'text-success',
    MEDIUM: 'text-warning', 
    LOW: 'text-muted-foreground',
  };

  const confidenceDots = {
    HIGH: '●●●',
    MEDIUM: '●●○',
    LOW: '●○○',
  };

  return (
    <div className={cn("rounded-lg overflow-hidden bg-muted/10", className)}>
      {/* Compact Header - Always visible */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between px-3 py-2 hover:bg-muted/20 transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <Brain className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium">Análisis CIE</span>
          <span className={cn("text-[10px] font-mono", confidenceColors[dataConfidence])}>
            {confidenceDots[dataConfidence]}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {predictedWinner} · {likelyFinish}
          </span>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          )}
        </div>
      </button>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="px-3 pb-3 pt-1">
          {/* Side by Side - Compact */}
          <div className="flex gap-3 mb-3">
            <CompactFighterCard
              fighter={fighter1}
              factors={f1Factors}
              strengths={f1Strengths}
              weaknesses={f1Weaknesses}
              isWinner={isF1Winner}
            />
            <CompactFighterCard
              fighter={fighter2}
              factors={f2Factors}
              strengths={f2Strengths}
              weaknesses={f2Weaknesses}
              isWinner={!isF1Winner}
            />
          </div>

          {/* Conclusion - Minimal */}
          <div className="p-2 rounded bg-primary/5 border border-primary/10">
            <div className="flex items-center gap-2 mb-1">
              <Target className="w-3 h-3 text-primary" />
              <span className="text-xs font-medium text-primary">{predictedWinner}</span>
              <span className="text-xs text-muted-foreground">vía {likelyFinish}</span>
            </div>
            {reasoning.length > 0 && (
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                {reasoning.slice(0, 2).join(' · ')}
              </p>
            )}
          </div>

          <p className="text-[10px] text-muted-foreground/60 mt-2 text-center">
            Análisis sin mercado · CIE v1.0
          </p>
        </div>
      )}
    </div>
  );
}
