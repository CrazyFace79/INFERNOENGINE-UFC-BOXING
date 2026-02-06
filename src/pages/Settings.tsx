import { useState } from 'react';
import { Shield, TrendingUp, Zap, Save, RefreshCw, DollarSign, Percent, BarChart3, Key } from 'lucide-react';
import { ApiCreditsMonitor } from '@/components/ApiCreditsMonitor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { type RiskMode, getRiskModeConfig } from '@/lib/engines/riskManager';
import { getQualityGateContext } from '@/lib/engines/qualityGate';

// Mode configurations
const MODE_CONFIGS: Record<RiskMode, {
  minEV: number;
  minOdds: number;
  minScore: number;
  maxPicks: number;
  baseStake: number;
  maxStake: number;
}> = {
  CONSERVADOR: { minEV: 0.08, minOdds: 1.8, minScore: 78, maxPicks: 2, baseStake: 0.01, maxStake: 0.02 },
  NORMAL: { minEV: 0.06, minOdds: 1.6, minScore: 72, maxPicks: 3, baseStake: 0.02, maxStake: 0.04 },
  AGRESIVO: { minEV: 0.05, minOdds: 1.5, minScore: 68, maxPicks: 5, baseStake: 0.03, maxStake: 0.06 },
};

export function SettingsPage() {
  const [mode, setMode] = useState<RiskMode>('NORMAL');
  const [bankroll, setBankroll] = useState(1000);
  const [saving, setSaving] = useState(false);

  const currentConfig = MODE_CONFIGS[mode];
  const modeDetails = getRiskModeConfig(mode);

  const handleSave = async () => {
    setSaving(true);
    // In production, save to Supabase or localStorage
    await new Promise(r => setTimeout(r, 500));
    toast.success('Configuración guardada');
    setSaving(false);
  };

  const ModeCard = ({ m, icon: Icon, color }: { m: RiskMode; icon: any; color: string }) => {
    const isSelected = mode === m;
    const config = MODE_CONFIGS[m];
    const details = getRiskModeConfig(m);

    return (
      <button
        onClick={() => setMode(m)}
        className={`p-4 rounded-xl text-left transition-all ${
          isSelected 
            ? `border-2 border-${color} bg-${color}/10` 
            : 'border border-border hover:border-muted-foreground/30 bg-card'
        }`}
      >
        <div className="flex items-center gap-3 mb-3">
          <div className={`p-2 rounded-lg ${isSelected ? `bg-${color}/20` : 'bg-muted'}`}>
            <Icon className={`w-5 h-5 ${isSelected ? `text-${color}` : 'text-muted-foreground'}`} />
          </div>
          <div>
            <h3 className="font-display text-xl">{m}</h3>
            {isSelected && <Badge variant="secondary" className="mt-1">Activo</Badge>}
          </div>
        </div>

        <p className="text-sm text-muted-foreground mb-4">
          {details.description}
        </p>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-muted/30 rounded p-2">
            <span className="text-muted-foreground">Min EV</span>
            <p className="font-mono">{(config.minEV * 100).toFixed(0)}%</p>
          </div>
          <div className="bg-muted/30 rounded p-2">
            <span className="text-muted-foreground">Min Odds</span>
            <p className="font-mono">{config.minOdds.toFixed(2)}</p>
          </div>
          <div className="bg-muted/30 rounded p-2">
            <span className="text-muted-foreground">Min Score</span>
            <p className="font-mono">{config.minScore}</p>
          </div>
          <div className="bg-muted/30 rounded p-2">
            <span className="text-muted-foreground">Max Picks</span>
            <p className="font-mono">{config.maxPicks}/día</p>
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="container py-8 max-w-4xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-5xl tracking-wider mb-2">
          CONFIGURACIÓN
        </h1>
        <p className="text-muted-foreground">
          Ajusta tu modo de riesgo y parámetros de apuesta
        </p>
      </div>

      {/* Risk Mode Section */}
      <section className="mb-8">
        <h2 className="font-display text-2xl mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary" />
          MODO DE RIESGO
        </h2>

        <div className="grid md:grid-cols-3 gap-4">
          <ModeCard m="CONSERVADOR" icon={Shield} color="success" />
          <ModeCard m="NORMAL" icon={TrendingUp} color="warning" />
          <ModeCard m="AGRESIVO" icon={Zap} color="destructive" />
        </div>
      </section>

      {/* Current Config Details */}
      <section className="mb-8">
        <div className="card-inferno rounded-xl p-6">
          <h3 className="font-display text-xl mb-4">PARÁMETROS ACTIVOS ({mode})</h3>
          
          <div className="grid md:grid-cols-2 gap-6">
            {/* Quality Gate */}
            <div>
              <h4 className="text-sm text-muted-foreground uppercase mb-3 flex items-center gap-2">
                <Shield className="w-4 h-4" /> Quality Gate
              </h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">EV Mínimo</span>
                  <span className="font-mono text-success">≥{(currentConfig.minEV * 100).toFixed(0)}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Cuota Mínima</span>
                  <span className="font-mono">≥{currentConfig.minOdds.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Score Mínimo</span>
                  <span className="font-mono">≥{currentConfig.minScore}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Picks Máximos/Día</span>
                  <span className="font-mono">{currentConfig.maxPicks}</span>
                </div>
              </div>
            </div>

            {/* Risk Manager */}
            <div>
              <h4 className="text-sm text-muted-foreground uppercase mb-3 flex items-center gap-2">
                <Percent className="w-4 h-4" /> Risk Manager
              </h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Stake Base</span>
                  <span className="font-mono">{(currentConfig.baseStake * 100).toFixed(0)}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Stake Máximo</span>
                  <span className="font-mono">{(currentConfig.maxStake * 100).toFixed(0)}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Drawdown Stop</span>
                  <span className="font-mono text-destructive">40%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bankroll Section */}
      <section className="mb-8">
        <h2 className="font-display text-2xl mb-4 flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-primary" />
          BANKROLL
        </h2>

        <div className="card-inferno rounded-xl p-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="bankroll">Capital Total ($)</Label>
              <Input
                id="bankroll"
                type="number"
                value={bankroll}
                onChange={(e) => setBankroll(Number(e.target.value))}
                className="mt-2 font-mono text-lg"
              />
              <p className="text-xs text-muted-foreground mt-2">
                Este valor se usa para calcular stakes
              </p>
            </div>

            <div className="bg-muted/30 rounded-lg p-4">
              <p className="text-sm text-muted-foreground mb-2">Con configuración actual:</p>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Stake Base</span>
                  <span className="font-mono">${(bankroll * currentConfig.baseStake).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Stake Máximo</span>
                  <span className="font-mono">${(bankroll * currentConfig.maxStake).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Stop Loss (40% DD)</span>
                  <span className="font-mono text-destructive">${(bankroll * 0.6).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* API Credits Monitor */}
      <section className="mb-8">
        <h2 className="font-display text-2xl mb-4 flex items-center gap-2">
          <Key className="w-5 h-5 text-primary" />
          CRÉDITOS API
        </h2>
        <ApiCreditsMonitor />
      </section>

      {/* Actions */}
      <div className="flex gap-4">
        <Button onClick={handleSave} disabled={saving} className="ember-glow">
          {saving ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Guardar Configuración
        </Button>
        <Button variant="secondary" onClick={() => setMode('NORMAL')}>
          Restaurar Defaults
        </Button>
      </div>
    </div>
  );
}
