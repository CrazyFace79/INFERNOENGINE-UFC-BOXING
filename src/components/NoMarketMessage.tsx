import { Brain, Shield, Clock } from 'lucide-react';

interface NoMarketMessageProps {
  combatReadCount: number;
}

export function NoMarketMessage({ combatReadCount }: NoMarketMessageProps) {
  const messages = [
    {
      icon: Brain,
      title: '🧠 Hoy solo análisis de combate',
      subtitle: `${combatReadCount} peleas analizadas por CIE`,
    },
    {
      icon: Shield,
      title: '💰 El mercado no ofrece ventaja',
      subtitle: 'Sin EV suficiente en las líneas actuales',
    },
    {
      icon: Clock,
      title: '🎯 Disciplina activa: esperar es ganar',
      subtitle: 'Los mejores picks requieren paciencia',
    },
  ];

  return (
    <div className="bg-muted/30 border border-border rounded-lg p-6 space-y-4">
      {messages.map((msg, idx) => {
        const Icon = msg.icon;
        return (
          <div key={idx} className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-muted">
              <Icon className="w-5 h-5 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium text-foreground">{msg.title}</p>
              <p className="text-sm text-muted-foreground">{msg.subtitle}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
