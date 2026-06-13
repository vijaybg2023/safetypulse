import { useState } from 'react';
import AppHeader from '@/components/AppHeader';
import BottomNav from '@/components/BottomNav';
import { CheckCircle } from 'lucide-react';

const PROGRAMME_DAYS = [
  { day: 1, theme: 'PPE Day', emoji: '🦺', desc: 'Proper personal protective equipment is your first line of defence.', bonus: 'Selfie in your full PPE', bonus_pts: 15, date: '1 Aug' },
  { day: 2, theme: 'Near Miss Awareness', emoji: '⚠️', desc: 'Near misses are accidents waiting to happen. Report them all!', bonus: 'Report a near miss scenario', bonus_pts: 20, date: '2 Aug' },
  { day: 3, theme: 'Chemical Safety', emoji: '🧪', desc: 'Know your chemicals, read the SDS, and handle with care.', bonus: 'Find a chemical hazard label in your area', bonus_pts: 15, date: '3 Aug' },
  { day: 4, theme: 'Manual Handling', emoji: '💪', desc: 'Lift smart, not hard. Protect your back every single day.', bonus: 'Demonstrate correct lifting technique', bonus_pts: 15, date: '4 Aug' },
  { day: 5, theme: 'Fire Safety', emoji: '🔥', desc: 'Know your exits, know your extinguisher, know your muster point.', bonus: 'Locate your nearest fire extinguisher', bonus_pts: 15, date: '5 Aug' },
  { day: 6, theme: 'Machine Guarding', emoji: '⚙️', desc: 'Never bypass a guard. Machine guards save hands, fingers, and lives.', bonus: 'Check your machine guards are in place', bonus_pts: 20, date: '6 Aug' },
  { day: 7, theme: '🏆 MID-WEEK MEGA CHALLENGE', emoji: '🏆', desc: 'Double points all day! Complete ALL activities for a mega bonus.', bonus: 'Complete quiz + hazard + pledge today', bonus_pts: 50, date: '7 Aug' },
  { day: 8, theme: 'Ergonomics Day', emoji: '🪑', desc: 'Your workstation should work for you. Adjust, stretch, and check posture.', bonus: 'Do a 5-min ergonomic stretch at your station', bonus_pts: 10, date: '8 Aug' },
  { day: 9, theme: 'Electrical Safety', emoji: '⚡', desc: 'Electricity is invisible and deadly. Respect it every time.', bonus: 'Check for exposed cables or damaged equipment', bonus_pts: 20, date: '9 Aug' },
  { day: 10, theme: 'Working at Height', emoji: '🪜', desc: 'Falls are the #1 cause of fatalities. Always use the right equipment.', bonus: 'Inspect a ladder or platform in your area', bonus_pts: 20, date: '10 Aug' },
  { day: 11, theme: 'Emergency Procedures', emoji: '🚨', desc: 'Know what to do before an emergency happens, not during.', bonus: 'Walk your emergency evacuation route', bonus_pts: 15, date: '11 Aug' },
  { day: 12, theme: 'Mental Health & Wellbeing', emoji: '🧠', desc: 'Safety isn\'t just physical. Look after your mind and your colleagues.', bonus: 'Check in on a colleague today', bonus_pts: 15, date: '12 Aug' },
  { day: 13, theme: 'Team Safety Audit', emoji: '📋', desc: 'Work together to make your area safer. Team up and do an audit!', bonus: 'Complete a team safety walk', bonus_pts: 30, date: '13 Aug' },
  { day: 14, theme: '🎉 Champions Day!', emoji: '🏅', desc: 'Celebrate two weeks of incredible safety engagement! Winners announced today.', bonus: 'Share your favourite safety lesson', bonus_pts: 25, date: '14 Aug' },
];

const TODAY_DAY = (() => {
  const start = new Date('2026-08-01');
  const now = new Date();
  const diff = Math.floor((now - start) / 86400000) + 1;
  return Math.max(1, Math.min(14, diff));
})();

export default function Calendar() {
  const [selected, setSelected] = useState(TODAY_DAY);
  const day = PROGRAMME_DAYS.find(d => d.day === selected);

  return (
    <div className="min-h-screen bg-background pb-24">
      <AppHeader title="Programme Calendar" subtitle="14 days of safety champions" />

      <div className="px-4 py-4">
        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1.5 mb-4">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
            <div key={i} className="text-center text-[10px] text-muted-foreground font-bold">{d}</div>
          ))}
          {PROGRAMME_DAYS.map(pd => {
            const isPast = pd.day < TODAY_DAY;
            const isToday = pd.day === TODAY_DAY;
            const isSelected = pd.day === selected;
            return (
              <button
                key={pd.day}
                onClick={() => setSelected(pd.day)}
                className={`aspect-square rounded-xl flex flex-col items-center justify-center transition-all text-xs font-bold border-2
                  ${isSelected ? 'bg-[#1A4731] border-[#1A4731] text-white scale-110 shadow-lg' :
                    isToday ? 'bg-[#7AC143]/20 border-[#7AC143] text-[#1A4731]' :
                    isPast ? 'bg-green-50 border-green-200 text-green-600' :
                    'bg-white border-border text-foreground hover:border-[#7AC143]'}`}
              >
                {isPast && !isSelected && <CheckCircle className="w-3 h-3 mb-0.5" />}
                {(!isPast || isSelected) && <span className="text-base leading-none">{pd.emoji}</span>}
                <span className="text-[9px] mt-0.5">{pd.day}</span>
              </button>
            );
          })}
        </div>

        {/* Day detail */}
        {day && (
          <div className="space-y-3 animate-bounce-in">
            <div className={`rounded-2xl p-5 text-white ${day.day === 7 || day.day === 14 ? 'bg-[#7AC143]' : 'bg-[#1A4731]'}`}>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-4xl">{day.emoji}</span>
                <div>
                  <p className="text-xs text-white/70 font-bold uppercase tracking-wider">{day.date} · Day {day.day}</p>
                  <p className="text-xl font-black leading-tight">{day.theme}</p>
                </div>
              </div>
              <p className="text-sm text-white/80">{day.desc}</p>
            </div>

            {day.bonus && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">⭐</span>
                  <p className="text-sm font-black text-yellow-700">Bonus Challenge</p>
                  <span className="ml-auto text-xs font-black text-yellow-600 bg-yellow-100 px-2 py-0.5 rounded-full">+{day.bonus_pts} pts</span>
                </div>
                <p className="text-sm text-yellow-700">{day.bonus}</p>
              </div>
            )}

            {day.day === TODAY_DAY && (
              <div className="bg-[#7AC143]/10 border border-[#7AC143] rounded-2xl p-3 text-center">
                <p className="text-sm font-black text-[#1A4731]">🔔 Today's Challenge — Get earning!</p>
              </div>
            )}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}