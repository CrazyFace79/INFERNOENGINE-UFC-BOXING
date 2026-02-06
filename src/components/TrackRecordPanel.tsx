import { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  Download, 
  ChevronDown, 
  ChevronUp,
  Target,
  Shield,
  Percent,
  Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { TrackRecordMetrics, TrackRecordByCategory } from '@/engines/trackRecordEngine';
import { generateTrackRecordCSV } from '@/engines/trackRecordEngine';

interface TrackRecordPanelProps {
  metrics: TrackRecordMetrics;
  byCategory?: TrackRecordByCategory;
  className?: string;
}

function MetricCard({ 
  label, 
  value, 
  suffix = '', 
  icon: Icon,
  positive = true,
  highlight = false,
}: {
  label: string;
  value: string | number;
  suffix?: string;
  icon: typeof TrendingUp;
  positive?: boolean;
  highlight?: boolean;
}) {
  return (
    <div className={cn(
      'rounded-lg border border-border p-4',
      highlight && 'border-primary/50 bg-primary/5'
    )}>
      <div className="flex items-center gap-2 mb-2">
        <Icon className={cn(
          'w-4 h-4',
          positive ? 'text-success' : 'text-destructive'
        )} />
        <span className="text-xs text-muted-foreground uppercase tracking-wide">
          {label}
        </span>
      </div>
      <p className={cn(
        'font-display text-2xl',
        positive ? 'text-success' : 'text-destructive',
        highlight && 'text-primary'
      )}>
        {value}{suffix}
      </p>
    </div>
  );
}

export function TrackRecordPanel({ 
  metrics, 
  byCategory,
  className 
}: TrackRecordPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'pickType' | 'sport' | 'odds'>('overview');

  const handleExportCSV = () => {
    const csv = generateTrackRecordCSV(metrics);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inferno-track-record-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={cn(
      'rounded-lg border border-border overflow-hidden bg-card',
      className
    )}>
      {/* Header */}
      <button
        onClick={() => setExpanded(v => !v)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 bg-muted/20 hover:bg-muted/30 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <BarChart3 className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
              TRACK RECORD DEL SISTEMA
            </p>
            <p className="text-sm font-semibold">
              ROI: <span className={cn(
                'font-mono',
                metrics.roi >= 0 ? 'text-success' : 'text-destructive'
              )}>
                {metrics.roi >= 0 ? '+' : ''}{metrics.roi.toFixed(2)}%
              </span>
              <span className="text-muted-foreground mx-2">|</span>
              Win Rate: <span className="font-mono text-foreground">{metrics.winRate.toFixed(1)}%</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-4 text-xs">
            <div>
              <span className="text-muted-foreground">Picks:</span>
              <span className="ml-1 font-mono">{metrics.totalPicks}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Skip Rate:</span>
              <span className="ml-1 font-mono">{metrics.skipRate.toFixed(1)}%</span>
            </div>
          </div>
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="p-4 border-t border-border">
          {/* Tabs */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            {[
              { id: 'overview', label: 'General' },
              { id: 'pickType', label: 'Por Tipo' },
              { id: 'sport', label: 'Por Deporte' },
              { id: 'odds', label: 'Por Cuota' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={cn(
                  'px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap',
                  activeTab === tab.id
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted/30 text-muted-foreground hover:bg-muted/50'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Overview */}
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                <MetricCard
                  label="ROI"
                  value={metrics.roi.toFixed(2)}
                  suffix="%"
                  icon={metrics.roi >= 0 ? TrendingUp : TrendingDown}
                  positive={metrics.roi >= 0}
                  highlight
                />
                <MetricCard
                  label="Win Rate"
                  value={metrics.winRate.toFixed(1)}
                  suffix="%"
                  icon={Target}
                  positive={metrics.winRate >= 50}
                />
                <MetricCard
                  label="Max Drawdown"
                  value={metrics.maxDrawdown.toFixed(2)}
                  suffix="u"
                  icon={TrendingDown}
                  positive={false}
                />
                <MetricCard
                  label="Skip Rate"
                  value={metrics.skipRate.toFixed(1)}
                  suffix="%"
                  icon={Shield}
                  positive={true}
                />
              </div>

              <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mb-4">
                <div className="text-center p-3 rounded bg-muted/20">
                  <p className="text-xs text-muted-foreground">Total Picks</p>
                  <p className="font-mono text-lg font-bold">{metrics.totalPicks}</p>
                </div>
                <div className="text-center p-3 rounded bg-success/10">
                  <p className="text-xs text-muted-foreground">Ganados</p>
                  <p className="font-mono text-lg font-bold text-success">{metrics.winningPicks}</p>
                </div>
                <div className="text-center p-3 rounded bg-destructive/10">
                  <p className="text-xs text-muted-foreground">Perdidos</p>
                  <p className="font-mono text-lg font-bold text-destructive">{metrics.losingPicks}</p>
                </div>
                <div className="text-center p-3 rounded bg-muted/20">
                  <p className="text-xs text-muted-foreground">Cuota Avg</p>
                  <p className="font-mono text-lg font-bold">{metrics.averageOdds.toFixed(2)}</p>
                </div>
                <div className="text-center p-3 rounded bg-success/10">
                  <p className="text-xs text-muted-foreground">Best Streak</p>
                  <p className="font-mono text-lg font-bold text-success">W{metrics.longestWinStreak}</p>
                </div>
                <div className="text-center p-3 rounded bg-destructive/10">
                  <p className="text-xs text-muted-foreground">Worst Streak</p>
                  <p className="font-mono text-lg font-bold text-destructive">L{metrics.longestLoseStreak}</p>
                </div>
              </div>

              {/* Events skipped */}
              <div className="p-3 rounded bg-muted/20 mb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">Eventos sin apostar</span>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-lg font-bold">{metrics.eventsSkipped}</span>
                    <span className="text-muted-foreground ml-1">/ {metrics.eventsTotal}</span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  El sistema descartó {metrics.skipRate.toFixed(1)}% de eventos por falta de edge
                </p>
              </div>
            </>
          )}

          {/* By Pick Type */}
          {activeTab === 'pickType' && byCategory?.byPickType && (
            <div className="space-y-3">
              {Object.entries(byCategory.byPickType).map(([type, m]) => (
                <div key={type} className="p-3 rounded bg-muted/20">
                  <div className="flex items-center justify-between mb-2">
                    <span className={cn(
                      'font-display text-sm',
                      type === 'KILL_SHOT' ? 'text-primary' : 'text-success'
                    )}>
                      {type === 'KILL_SHOT' ? '🔥 KILL SHOT' : '💰 VALUE PLAY'}
                    </span>
                    <span className={cn(
                      'font-mono font-bold',
                      m.roi >= 0 ? 'text-success' : 'text-destructive'
                    )}>
                      {m.roi >= 0 ? '+' : ''}{m.roi.toFixed(2)}% ROI
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-center text-xs">
                    <div>
                      <p className="text-muted-foreground">Picks</p>
                      <p className="font-mono font-bold">{m.totalPicks}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Win Rate</p>
                      <p className="font-mono font-bold">{m.winRate.toFixed(1)}%</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Avg Odds</p>
                      <p className="font-mono font-bold">{m.averageOdds.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Yield</p>
                      <p className={cn(
                        'font-mono font-bold',
                        m.yield >= 0 ? 'text-success' : 'text-destructive'
                      )}>
                        {m.yield >= 0 ? '+' : ''}{m.yield.toFixed(2)}%
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* By Sport */}
          {activeTab === 'sport' && byCategory?.bySport && (
            <div className="space-y-3">
              {Object.entries(byCategory.bySport).map(([sport, m]) => (
                <div key={sport} className="p-3 rounded bg-muted/20">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-display text-sm uppercase">{sport}</span>
                    <span className={cn(
                      'font-mono font-bold',
                      m.roi >= 0 ? 'text-success' : 'text-destructive'
                    )}>
                      {m.roi >= 0 ? '+' : ''}{m.roi.toFixed(2)}% ROI
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-center text-xs">
                    <div>
                      <p className="text-muted-foreground">Picks</p>
                      <p className="font-mono font-bold">{m.totalPicks}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Win Rate</p>
                      <p className="font-mono font-bold">{m.winRate.toFixed(1)}%</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Max DD</p>
                      <p className="font-mono font-bold text-destructive">{m.maxDrawdown.toFixed(2)}u</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Yield</p>
                      <p className={cn(
                        'font-mono font-bold',
                        m.yield >= 0 ? 'text-success' : 'text-destructive'
                      )}>
                        {m.yield >= 0 ? '+' : ''}{m.yield.toFixed(2)}%
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* By Odds Range */}
          {activeTab === 'odds' && byCategory?.byOddsRange && (
            <div className="space-y-3">
              {Object.entries(byCategory.byOddsRange).map(([range, m]) => (
                <div key={range} className="p-3 rounded bg-muted/20">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-sm">Cuota {range}</span>
                    <span className={cn(
                      'font-mono font-bold',
                      m.roi >= 0 ? 'text-success' : 'text-destructive'
                    )}>
                      {m.roi >= 0 ? '+' : ''}{m.roi.toFixed(2)}% ROI
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div>
                      <p className="text-muted-foreground">Picks</p>
                      <p className="font-mono font-bold">{m.totalPicks}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Win Rate</p>
                      <p className="font-mono font-bold">{m.winRate.toFixed(1)}%</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Yield</p>
                      <p className={cn(
                        'font-mono font-bold',
                        m.yield >= 0 ? 'text-success' : 'text-destructive'
                      )}>
                        {m.yield >= 0 ? '+' : ''}{m.yield.toFixed(2)}%
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Export Button */}
          <div className="mt-4 flex justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              Export Track Record
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
