import { Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

interface BoxingPageProps {
  adminMode?: boolean;
}

export function BoxingPage({ adminMode }: BoxingPageProps) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center max-w-md px-6">
        <Shield className="w-16 h-16 text-muted-foreground mx-auto mb-6" />
        <h2 className="font-display text-3xl tracking-wider mb-4 text-muted-foreground">
          MÓDULO DESACTIVADO
        </h2>
        <p className="text-muted-foreground mb-8">
          Boxing module temporarily disabled while data validation is completed.
        </p>
        <Link to="/ufc">
          <Button variant="outline">Volver al Engine</Button>
        </Link>
      </div>
    </div>
  );
}
