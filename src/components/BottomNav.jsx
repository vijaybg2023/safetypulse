import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Shield, AlertTriangle, Trophy, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/quiz', icon: Shield, label: 'Quiz' },
  { path: '/hazard', icon: AlertTriangle, label: 'Hazard' },
  { path: '/leaderboard', icon: Trophy, label: 'Leaders' },
  { path: '/spin', icon: Zap, label: 'Spin' },
];

export default function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-border shadow-2xl z-40">
      <div className="flex items-center justify-around px-2 pt-2 pb-4">
        {NAV.map(({ path, icon: Icon, label }) => {
          const active = location.pathname === path;
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className="flex flex-col items-center gap-0.5 px-3 py-1 min-w-[56px]"
            >
              <div className={cn(
                'p-2 rounded-xl transition-all duration-200',
                active ? 'bg-[#1A4731] shadow-md scale-110' : 'bg-transparent'
              )}>
                <Icon className={cn('w-5 h-5', active ? 'text-[#7AC143]' : 'text-muted-foreground')} />
              </div>
              <span className={cn('text-[10px] font-semibold', active ? 'text-[#1A4731]' : 'text-muted-foreground')}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}