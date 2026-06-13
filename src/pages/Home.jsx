import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import AppHeader from '@/components/AppHeader';
import CountdownTimer from '@/components/CountdownTimer';
import BottomNav from '@/components/BottomNav';
import { Shield, AlertTriangle, Zap, Heart, Trophy, Star, Flame, ChevronRight, CalendarDays, Settings } from 'lucide-react';

const TODAY_DAY = (() => {
  const start = new Date('2026-08-01');
  const now = new Date();
  const diff = Math.floor((now - start) / 86400000) + 1;
  return Math.max(1, Math.min(14, diff));
})();

const DAY_THEMES = [
  { day: 1, theme: 'PPE Day', emoji: '🦺', color: 'bg-orange-500' },
  { day: 2, theme: 'Near Miss Awareness', emoji: '⚠️', color: 'bg-yellow-500' },
  { day: 3, theme: 'Chemical Safety', emoji: '🧪', color: 'bg-purple-500' },
  { day: 4, theme: 'Manual Handling', emoji: '💪', color: 'bg-blue-500' },
  { day: 5, theme: 'Fire Safety', emoji: '🔥', color: 'bg-red-500' },
  { day: 6, theme: 'Machine Guarding', emoji: '⚙️', color: 'bg-gray-600' },
  { day: 7, theme: 'Mid-Week Mega Challenge', emoji: '🏆', color: 'bg-[#7AC143]' },
  { day: 8, theme: 'Ergonomics Day', emoji: '🪑', color: 'bg-teal-500' },
  { day: 9, theme: 'Electrical Safety', emoji: '⚡', color: 'bg-yellow-600' },
  { day: 10, theme: 'Working at Height', emoji: '🪜', color: 'bg-sky-500' },
  { day: 11, theme: 'Emergency Procedures', emoji: '🚨', color: 'bg-red-600' },
  { day: 12, theme: 'Mental Health & Wellbeing', emoji: '🧠', color: 'bg-pink-500' },
  { day: 13, theme: 'Team Safety Audit', emoji: '📋', color: 'bg-indigo-500' },
  { day: 14, theme: 'Champions Day! 🎉', emoji: '🏅', color: 'bg-[#1A4731]' },
];

const ACTIVITIES = [
  { icon: Shield, label: 'Daily Quiz', desc: "Answer today's safety trivia", path: '/quiz', color: 'bg-[#1A4731]', pts: '+10–20 pts' },
  { icon: AlertTriangle, label: 'Spot a Hazard', desc: 'Report & earn big points', path: '/hazard', color: 'bg-orange-500', pts: '+50 pts' },
  { icon: Zap, label: 'Spin & Win', desc: 'Your daily lucky spin', path: '/spin', color: 'bg-[#7AC143]', pts: 'Up to 50 pts' },
  { icon: Heart, label: 'Pledge Wall', desc: 'Make your safety pledge', path: '/pledge', color: 'bg-pink-500', pts: '+20 pts' },
];

export default function Home() {
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [todayTheme] = useState(DAY_THEMES.find(d => d.day === TODAY_DAY) || DAY_THEMES[0]);

  useEffect(() => {
    const id = localStorage.getItem('safety_employee_id');
    if (id) {
      base44.entities.Employee.filter({ id }).then(results => {
        if (results.length > 0) setEmployee(results[0]);
      });
    }
  }, []);

  const handleAdminAccess = () => {
    localStorage.setItem('safety_admin_mode', 'true');
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <AppHeader title="Safety Champions" employee={employee} />

      <div className="px-4 -mt-2 space-y-4 pb-6">
        {/* Points card */}
        {employee && (
          <div className="bg-white rounded-2xl shadow-sm border border-border p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground font-medium">Your Points</p>
              <p className="text-3xl font-black text-[#1A4731]">{(employee.total_points || 0).toLocaleString()}</p>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                {employee.quiz_streak > 0 && (
                  <div className="flex items-center gap-1 bg-orange-100 text-orange-600 text-xs font-bold px-2 py-0.5 rounded-full">
                    <Flame className="w-3 h-3" /> {employee.quiz_streak}-day streak
                  </div>
                )}
                {(employee.badges || []).length > 0 && (
                  <div className="flex items-center gap-1 bg-yellow-100 text-yellow-700 text-xs font-bold px-2 py-0.5 rounded-full">
                    <Star className="w-3 h-3" /> {employee.badges.length} badge{employee.badges.length > 1 ? 's' : ''}
                  </div>
                )}
              </div>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-[#7AC143] flex items-center justify-center shadow-md">
              <Trophy className="w-7 h-7 text-white" />
            </div>
          </div>
        )}

        {/* Today's theme */}
        <div className={`${todayTheme.color} rounded-2xl p-4 text-white relative overflow-hidden`}>
          <div className="absolute top-2 right-3 text-5xl opacity-30">{todayTheme.emoji}</div>
          <div className="text-xs font-bold uppercase tracking-wider text-white/70 mb-1">Day {TODAY_DAY} of 14</div>
          <div className="text-xl font-black">{todayTheme.theme}</div>
          <div className="text-sm text-white/80 mt-0.5">Today's safety focus</div>
        </div>

        {/* Countdown */}
        <CountdownTimer />

        {/* Activities */}
        <div>
          <h2 className="text-base font-black text-foreground mb-3">Today's Activities</h2>
          <div className="grid grid-cols-2 gap-3">
            {ACTIVITIES.map(({ icon: Icon, label, desc, path, color, pts }) => (
              <button
                key={path}
                onClick={() => navigate(path)}
                className="bg-white rounded-2xl p-4 border border-border text-left shadow-sm active:scale-95 transition-transform"
              >
                <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-3 shadow`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <p className="text-sm font-black text-foreground leading-tight">{label}</p>
                <p className="text-xs text-muted-foreground mt-0.5 leading-tight">{desc}</p>
                <div className="mt-2 text-[11px] font-bold text-[#7AC143]">{pts}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Quick links */}
        <div className="flex gap-3">
          <button onClick={() => navigate('/leaderboard')} className="flex-1 bg-white rounded-2xl p-4 border border-border flex items-center gap-3 shadow-sm active:scale-95 transition-transform">
            <div className="w-9 h-9 rounded-xl bg-[#1A4731] flex items-center justify-center flex-shrink-0">
              <Trophy className="w-4 h-4 text-[#7AC143]" />
            </div>
            <div className="text-left">
              <p className="text-xs font-black text-foreground">Leaderboard</p>
              <p className="text-[10px] text-muted-foreground">Rankings</p>
            </div>
          </button>
          <button onClick={() => navigate('/calendar')} className="flex-1 bg-white rounded-2xl p-4 border border-border flex items-center gap-3 shadow-sm active:scale-95 transition-transform">
            <div className="w-9 h-9 rounded-xl bg-indigo-500 flex items-center justify-center flex-shrink-0">
              <CalendarDays className="w-4 h-4 text-white" />
            </div>
            <div className="text-left">
              <p className="text-xs font-black text-foreground">Calendar</p>
              <p className="text-[10px] text-muted-foreground">14-day plan</p>
            </div>
          </button>
        </div>

        {/* Admin access */}
        <button onClick={handleAdminAccess} className="w-full flex items-center justify-center gap-2 text-xs text-muted-foreground py-2">
          <Settings className="w-3.5 h-3.5" /> EHS Admin Access
        </button>
      </div>

      <BottomNav />
    </div>
  );
}