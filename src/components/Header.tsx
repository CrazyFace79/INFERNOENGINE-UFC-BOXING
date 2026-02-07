import { Link, useLocation } from 'react-router-dom';
import { Flame, Swords, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LiveStatusIndicator } from '@/components/LiveStatusIndicator';

interface HeaderProps {
  adminMode?: boolean;
}

export function Header({ adminMode }: HeaderProps) {
  const location = useLocation();

  // UFC only — Boxing removed from nav
  const navItems = [
    { path: '/ufc', label: 'UFC', icon: Swords },
    { path: '/settings', label: 'CONFIG', icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container flex h-14 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="relative">
            <Flame className="w-7 h-7 text-primary group-hover:animate-pulse-ember" />
            <div className="absolute inset-0 blur-lg bg-primary/30 group-hover:bg-primary/50 transition-colors" />
          </div>
          <span className="font-display text-xl tracking-wider">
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
                  'flex items-center gap-2 px-4 py-2 font-display text-base tracking-wide transition-colors',
                  'hover:text-primary',
                  isActive && 'nav-active text-primary'
                )}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <LiveStatusIndicator />
      </div>
    </header>
  );
}
