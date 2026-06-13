import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import AppHeader from '@/components/AppHeader';
import BottomNav from '@/components/BottomNav';
import { Trophy, Medal } from 'lucide-react';

export default function Leaderboard() {
  const [individuals, setIndividuals] = useState([]);
  const [siteScores, setSiteScores] = useState([]);
  const [tab, setTab] = useState('individual');
  const [loading, setLoading] = useState(true);
  const [myId] = useState(() => localStorage.getItem('safety_employee_id'));

  useEffect(() => {
    const load = async () => {
      const txns = await base44.entities.PointTransaction.list('-created_date', 500);

      // Aggregate individual points
      const indMap = {};
      txns.forEach(t => {
        if (!indMap[t.employee_id]) indMap[t.employee_id] = { employee_id: t.employee_id, name: t.employee_name, site: t.site, team: t.team, points: 0 };
        indMap[t.employee_id].points += t.points;
      });
      const indArr = Object.values(indMap).sort((a, b) => b.points - a.points).slice(0, 20);
      setIndividuals(indArr);

      // Aggregate site points
      const siteMap = {};
      txns.forEach(t => {
        if (!t.site) return;
        if (!siteMap[t.site]) siteMap[t.site] = { site: t.site, points: 0, members: new Set() };
        siteMap[t.site].points += t.points;
        siteMap[t.site].members.add(t.employee_id);
      });
      const siteArr = Object.values(siteMap).map(s => ({ ...s, members: s.members.size })).sort((a, b) => b.points - a.points);
      setSiteScores(siteArr);

      setLoading(false);
    };
    load();
  }, []);

  const rankIcon = (i) => {
    if (i === 0) return '🥇';
    if (i === 1) return '🥈';
    if (i === 2) return '🥉';
    return `${i + 1}`;
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <AppHeader title="Leaderboard" subtitle="Who's leading the safety charge?" />

      {/* Tabs */}
      <div className="flex bg-muted mx-4 mt-4 rounded-xl p-1 gap-1">
        <button onClick={() => setTab('individual')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${tab === 'individual' ? 'bg-white text-[#1A4731] shadow-sm' : 'text-muted-foreground'}`}>
          🏆 Champions
        </button>
        <button onClick={() => setTab('site')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${tab === 'site' ? 'bg-white text-[#1A4731] shadow-sm' : 'text-muted-foreground'}`}>
          🏭 Sites
        </button>
      </div>

      <div className="px-4 py-4">
        {loading ? (
          <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-[#7AC143] border-t-transparent rounded-full animate-spin" /></div>
        ) : tab === 'individual' ? (
          <div className="space-y-3">
            {/* Top 3 podium */}
            {individuals.length >= 3 && (
              <div className="bg-[#1A4731] rounded-2xl p-4 mb-4">
                <p className="text-center text-xs font-bold text-[#7AC143] uppercase tracking-wider mb-4">Top Champions</p>
                <div className="flex items-end justify-center gap-3">
                  {[1, 0, 2].map(pos => {
                    const person = individuals[pos];
                    const heights = ['h-20', 'h-28', 'h-16'];
                    const podiumColors = ['bg-[#7AC143]/30', 'bg-[#FFD700]/40', 'bg-white/20'];
                    return (
                      <div key={pos} className="flex flex-col items-center gap-1 flex-1">
                        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white font-black text-sm">
                          {person.name?.[0] || '?'}
                        </div>
                        <p className="text-white text-xs font-bold text-center leading-tight truncate w-full text-center">{person.name?.split(' ')[0]}</p>
                        <p className="text-[#7AC143] text-xs font-black">{person.points} pts</p>
                        <div className={`w-full ${heights[pos]} ${podiumColors[pos]} rounded-t-lg flex items-start justify-center pt-2`}>
                          <span className="text-lg">{['🥈', '🥇', '🥉'][pos]}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Full list */}
            {individuals.map((person, i) => {
              const isMe = person.employee_id === myId;
              return (
                <div key={person.employee_id} className={`flex items-center gap-3 p-4 rounded-2xl border shadow-sm ${isMe ? 'bg-[#7AC143]/10 border-[#7AC143]' : 'bg-white border-border'}`}>
                  <div className="w-8 text-center font-black text-lg">{rankIcon(i)}</div>
                  <div className="w-10 h-10 rounded-full bg-[#1A4731] flex items-center justify-center text-white font-black text-sm flex-shrink-0">
                    {person.name?.[0] || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-foreground truncate">{person.name} {isMe && <span className="text-[#7AC143] text-xs">(You)</span>}</p>
                    <p className="text-xs text-muted-foreground">{person.team} · {person.site}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-black text-[#1A4731]">{person.points.toLocaleString()}</p>
                    <p className="text-[10px] text-muted-foreground">pts</p>
                  </div>
                </div>
              );
            })}

            {individuals.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <Trophy className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No points earned yet. Be the first!</p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {siteScores.map((site, i) => (
              <div key={site.site} className={`bg-white rounded-2xl border border-border p-4 shadow-sm flex items-center gap-3`}>
                <div className="w-10 text-center text-2xl">{rankIcon(i)}</div>
                <div className="flex-1">
                  <p className="font-bold text-foreground text-sm">{site.site}</p>
                  <p className="text-xs text-muted-foreground">{site.members} participant{site.members !== 1 ? 's' : ''}</p>
                </div>
                <div className="text-right">
                  <p className="text-base font-black text-[#1A4731]">{site.points.toLocaleString()}</p>
                  <p className="text-[10px] text-muted-foreground">total pts</p>
                </div>
              </div>
            ))}
            {siteScores.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <Medal className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No site data yet.</p>
              </div>
            )}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}