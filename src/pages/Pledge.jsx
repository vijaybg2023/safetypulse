import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import AppHeader from '@/components/AppHeader';
import BottomNav from '@/components/BottomNav';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Heart, Shield } from 'lucide-react';

const EXAMPLE_PLEDGES = [
  'I will always wear my PPE before entering the production floor.',
  'I commit to reporting every near miss, no matter how small.',
  'I will speak up if I see something unsafe — safety is everyone\'s responsibility.',
  'I will take 5 minutes before every shift to check my workstation is safe.',
];

export default function Pledge() {
  const [employee, setEmployee] = useState(null);
  const [myPledge, setMyPledge] = useState(null);
  const [allPledges, setAllPledges] = useState([]);
  const [pledgeText, setPledgeText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [likedIds, setLikedIds] = useState([]);

  useEffect(() => {
    const init = async () => {
      const eid = localStorage.getItem('safety_employee_id');
      if (eid) {
        const emps = await base44.entities.Employee.filter({ id: eid });
        if (emps.length > 0) setEmployee(emps[0]);
        const mine = await base44.entities.SafetyPledge.filter({ employee_id: eid });
        if (mine.length > 0) setMyPledge(mine[0]);
      }
      const all = await base44.entities.SafetyPledge.list('-likes', 50);
      setAllPledges(all);
      setLoading(false);
    };
    init();
  }, []);

  const handleSubmit = async () => {
    if (!pledgeText.trim()) return;
    setSubmitting(true);
    const eid = localStorage.getItem('safety_employee_id');
    const pledge = await base44.entities.SafetyPledge.create({
      employee_id: eid,
      employee_name: employee?.name || '',
      site: employee?.site || '',
      team: employee?.team || '',
      pledge_text: pledgeText,
      likes: 0,
      liked_by: [],
      bonus_awarded: false,
    });
    // Award points
    await base44.entities.PointTransaction.create({ employee_id: eid, employee_name: employee?.name, site: employee?.site, team: employee?.team, points: 20, reason: 'Safety Pledge', activity_type: 'pledge' });
    await base44.entities.Employee.update(eid, { total_points: (employee?.total_points || 0) + 20, pledge_submitted: true });
    setMyPledge(pledge);
    setAllPledges(p => [pledge, ...p]);
    setPledgeText('');
    setSubmitting(false);
  };

  const handleLike = async (pledge) => {
    const eid = localStorage.getItem('safety_employee_id');
    if (!eid || pledge.employee_id === eid || likedIds.includes(pledge.id)) return;
    const newLikes = (pledge.likes || 0) + 1;
    const newLikedBy = [...(pledge.liked_by || []), eid];
    await base44.entities.SafetyPledge.update(pledge.id, { likes: newLikes, liked_by: newLikedBy });

    // Award bonus if 5 likes milestone
    if (newLikes === 5 && !pledge.bonus_awarded) {
      await base44.entities.Employee.update(pledge.employee_id, { total_points: ((await base44.entities.Employee.filter({ id: pledge.employee_id }))[0]?.total_points || 0) + 15 });
      await base44.entities.SafetyPledge.update(pledge.id, { bonus_awarded: true });
    }

    setAllPledges(ps => ps.map(p => p.id === pledge.id ? { ...p, likes: newLikes, liked_by: newLikedBy } : p));
    setLikedIds(ids => [...ids, pledge.id]);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <AppHeader title="Pledge Wall" subtitle="Make your safety commitment" />

      <div className="px-4 py-4 space-y-4">
        {!myPledge ? (
          <div className="space-y-4">
            <div className="bg-[#1A4731] rounded-2xl p-4 text-white">
              <p className="font-black text-lg">Make your pledge!</p>
              <p className="text-sm text-white/70 mt-1">Write your personal safety commitment. Earn <span className="text-[#7AC143] font-bold">+20 pts</span>. Get 5 likes for a <span className="text-[#7AC143] font-bold">bonus +15 pts</span>!</p>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1A4731] uppercase tracking-wider block mb-2">Your Safety Pledge</label>
              <Textarea
                placeholder='e.g. "I pledge to always wear my PPE and report any hazard I see."'
                value={pledgeText}
                onChange={e => setPledgeText(e.target.value)}
                className="rounded-xl min-h-[100px] text-sm"
              />
            </div>

            {/* Examples */}
            <div>
              <p className="text-xs font-bold text-muted-foreground mb-2">Need inspiration?</p>
              <div className="space-y-2">
                {EXAMPLE_PLEDGES.map((p, i) => (
                  <button key={i} onClick={() => setPledgeText(p)} className="w-full text-left text-xs bg-muted hover:bg-[#7AC143]/10 rounded-xl p-3 text-foreground transition-colors border border-transparent hover:border-[#7AC143]/30">
                    💬 {p}
                  </button>
                ))}
              </div>
            </div>

            <Button onClick={handleSubmit} disabled={submitting || !pledgeText.trim()} className="w-full h-12 bg-[#7AC143] hover:bg-[#6aad39] text-white rounded-xl font-bold text-base">
              {submitting ? 'Posting...' : '✍️ Post My Pledge'}
            </Button>
          </div>
        ) : (
          <div className="bg-[#7AC143]/10 border border-[#7AC143] rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-5 h-5 text-[#7AC143]" />
              <span className="text-sm font-black text-[#1A4731]">Your Pledge</span>
            </div>
            <p className="text-sm text-foreground italic">"{myPledge.pledge_text}"</p>
            <div className="flex items-center gap-1 mt-2 text-pink-500 text-sm font-bold">
              <Heart className="w-4 h-4 fill-pink-500" /> {myPledge.likes || 0} likes
            </div>
          </div>
        )}

        {/* All pledges */}
        <div>
          <p className="text-sm font-black text-foreground mb-3">💬 Team Pledges ({allPledges.length})</p>
          {loading ? (
            <div className="flex justify-center py-8"><div className="w-6 h-6 border-2 border-[#7AC143] border-t-transparent rounded-full animate-spin" /></div>
          ) : allPledges.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">Be the first to make a pledge!</div>
          ) : (
            <div className="space-y-3">
              {allPledges.map(p => {
                const eid = localStorage.getItem('safety_employee_id');
                const canLike = eid && p.employee_id !== eid && !likedIds.includes(p.id) && !(p.liked_by || []).includes(eid);
                return (
                  <div key={p.id} className="bg-white rounded-2xl border border-border p-4 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 rounded-full bg-[#1A4731] flex items-center justify-center text-white font-black text-xs flex-shrink-0">{p.employee_name?.[0] || '?'}</div>
                      <div>
                        <p className="text-xs font-bold text-foreground">{p.employee_name || 'Anonymous'}</p>
                        <p className="text-[10px] text-muted-foreground">{p.team} · {p.site}</p>
                      </div>
                    </div>
                    <p className="text-sm text-foreground italic">"{p.pledge_text}"</p>
                    <div className="flex items-center justify-between mt-3">
                      <span className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Heart className={`w-4 h-4 ${(p.likes || 0) > 0 ? 'fill-pink-500 text-pink-500' : ''}`} /> {p.likes || 0}
                      </span>
                      {canLike && (
                        <button onClick={() => handleLike(p)} className="text-xs font-bold text-pink-500 bg-pink-50 hover:bg-pink-100 px-3 py-1 rounded-full transition-colors">
                          ❤️ Like
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}