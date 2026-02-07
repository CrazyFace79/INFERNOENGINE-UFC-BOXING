import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';

type ConnectionStatus = 'LIVE' | 'CONNECTING' | 'ERROR';

export function LiveStatusIndicator() {
  const [status, setStatus] = useState<ConnectionStatus>('CONNECTING');

  useEffect(() => {
    let mounted = true;

    const checkConnection = async () => {
      try {
        const { error } = await supabase.from('events').select('id').limit(1);
        if (!mounted) return;
        setStatus(error ? 'ERROR' : 'LIVE');
      } catch {
        if (mounted) setStatus('ERROR');
      }
    };

    checkConnection();
    const interval = setInterval(checkConnection, 60000);
    return () => { mounted = false; clearInterval(interval); };
  }, []);

  const config: Record<ConnectionStatus, { color: string; dotColor: string }> = {
    LIVE: { color: 'text-success', dotColor: 'bg-success' },
    CONNECTING: { color: 'text-warning', dotColor: 'bg-warning' },
    ERROR: { color: 'text-destructive', dotColor: 'bg-destructive' },
  };

  const c = config[status];

  return (
    <div className="flex items-center gap-2">
      <div className="relative flex items-center">
        <div className={cn('w-2 h-2 rounded-full', c.dotColor)} />
        {status === 'LIVE' && (
          <div className={cn('absolute w-2 h-2 rounded-full animate-ping', c.dotColor)} />
        )}
      </div>
      <span className={cn('text-xs font-mono tracking-wider', c.color)}>
        {status}
      </span>
    </div>
  );
}
