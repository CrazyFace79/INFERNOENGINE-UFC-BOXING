import { Link, useLocation } from 'react-router-dom';
import { Flame, Shield, Swords, Target, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HeaderProps {
  adminMode: boolean;
  onAdminModeChange?: (value: boolean) => void;
}

export function Header({ adminMode }: HeaderProps) {
  const location = useLocation();

  const navItems = [
    { path: '/ufc', label: 'UFC', icon: Swords },
    { path: '/boxing', label: 'BOXING', icon: Shield },
    { path: '/decision-today', label: 'DECISIÓN', icon: Target },
    { path: '/settings', label: 'CONFIG', icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="relative">
            <Flame className="w-8 h-8 text-primary group-hover:animate-pulse-ember" />
            <div className="absolute inset-0 blur-lg bg-primary/30 group-hover:bg-primary/50 transition-colors" />
          </div>
          <span className="font-display text-2xl tracking-wider">
            INFERNO<span className="text-primary">ENGINE</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 font-display text-lg tracking-wide transition-colors',
                  'hover:text-primary',
                  isActive && 'nav-active text-primary'
                )}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Admin toggle removed — no fake auth states */}
        <div className="w-[1px]" />
      </div>
    </header>
  );
}
