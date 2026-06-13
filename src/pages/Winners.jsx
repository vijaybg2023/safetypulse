import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import AppHeader from '@/components/AppHeader';
import BottomNav from '@/components/BottomNav';
import Confetti from '@/components/Confetti';
import { Trophy, Award, Star } from 'lucide-react';

export default function Winners() {
  const [winners, setWinners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [myId] = useState(() => localStorage.getItem('safety_employee_id'));
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    base44.entities.Employee.filter({ is_winner: true }).then(data => {
      setWinners(data);
      if (data.some(w => w.id === myId)) setShowConfetti(true);
      setLoading(false);
    });
  }, []);

  const categoryIcon = (cat) => {
    if (cat?.includes('1st')) return '🥇';
    if (cat?.includes('2nd')) return '🥈';
    if (cat?.includes('3rd')) return '🥉';
    return '⭐';
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <Confetti active={showConfetti} />
      <AppHeader title="Champions" subtitle="Our Safety Champions — August 2026" />

      <div className="px-4 py-4 space-y-4">
        {loading ? (
          <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-[#7AC143] border-t-transparent rounded-full animate-spin" /></div>
        ) : winners.length === 0 ? (
          <div className="text-center py-16">
            <Trophy className="w-12 h-12 mx-auto mb-4 text-[#7AC143] opacity-50" />
            <p className="text-muted-foreground font-medium">Winners will be announced on 14th August!</p>
            <p className="text-sm text-muted-foreground mt-1">Keep earning points to be in with a chance 🚀</p>
          </div>
        ) : (
          <>
            <div className="hero-gradient rounded-2xl p-6 text-center text-white">
              <div className="text-5xl mb-3">🏆</div>
              <h2 className="text-2xl font-black">Safety Champions!</h2>
              <p className="text-sm text-white/70 mt-1">August 2026 · Two-Week Safety Programme</p>
            </div>

            {winners.map(w => {
              const isMe = w.id === myId;
              return (
                <div key={w.id} className={`rounded-2xl border p-5 shadow-sm ${isMe ? 'bg-[#7AC143]/10 border-[#7AC143]' : 'bg-white border-border'}`}>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="text-4xl">{categoryIcon(w.winner_category)}</div>
                    <div className="w-14 h-14 rounded-full bg-[#1A4731] flex items-center justify-center text-white font-black text-xl shadow-md">
                      {w.name?.[0] || '?'}
                    </div>
                    <div>
                      <p className="font-black text-lg text-foreground">{w.name}</p>
                      <p className="text-sm text-muted-foreground">{w.site}</p>
                      <p className="text-xs text-[#7AC143] font-bold mt-0.5">{w.winner_category}</p>
                    </div>
                  </div>

                  <div className="bg-muted rounded-xl p-3 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-muted-foreground">Final Score</p>
                      <p className="text-xl font-black text-[#1A4731]">{(w.total_points || 0).toLocaleString()} pts</p>
                    </div>
                    <div className="flex gap-1 flex-wrap justify-end">
                      {(w.badges || []).map((b, i) => (
                        <span key={i} className="text-xs bg-yellow-100 text-yellow-700 font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5">
                          <Star className="w-2.5 h-2.5 fill-yellow-500" /> {b}
                        </span>
                      ))}
                    </div>
                  </div>

                  {isMe && (
                    <div className="mt-4 bg-[#1A4731] rounded-xl p-4 text-white text-center animate-bounce-in">
                      <p className="text-2xl mb-1">🎉</p>
                      <p className="font-black">Congratulations, {w.name}!</p>
                      <p className="text-xs text-white/70 mt-1">Your certificate has been generated. Well done champion!</p>
                    </div>
                  )}

                  {w.certificate_generated && (
                    <div className="mt-3 border border-dashed border-[#7AC143] rounded-xl p-3 text-center">
                      <Award className="w-5 h-5 text-[#7AC143] mx-auto mb-1" />
                      <p className="text-xs font-bold text-[#1A4731]">Digital Certificate Issued ✅</p>
                      <p className="text-[10px] text-muted-foreground">Check your email for your certificate</p>
                    </div>
                  )}
                </div>
              );
            })}
          </>
        )}
      </div>

      <BottomNav />
    </div>
  );
}