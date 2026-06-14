import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Users, AlertTriangle, Trophy, BarChart2, Plus, CheckCircle, XCircle, Award, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const TABS = [
  { id: 'dashboard', label: '📊 Dashboard', icon: BarChart2 },
  { id: 'hazards', label: '⚠️ Hazards', icon: AlertTriangle },
  { id: 'quiz', label: '🧠 Quiz Setup', icon: Shield },
  { id: 'winners', label: '🏆 Winners', icon: Trophy },
];

export default function Admin() {
  const [tab, setTab] = useState('dashboard');
  const [stats, setStats] = useState({ employees: 0, points: 0, hazards: 0, pledges: 0, quizzes: 0 });
  const [hazards, setHazards] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [newQ, setNewQ] = useState({ day_number: 1, question: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_answer: 'a', explanation: '', points: 10 });
  const [feedback, setFeedback] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [tab]);

  const loadData = async () => {
    setLoading(true);
    if (tab === 'dashboard' || tab === 'winners') {
      const [emps, txns, haz, pledges] = await Promise.all([
        base44.entities.Employee.list(),
        base44.entities.PointTransaction.list('-created_date', 500),
        base44.entities.HazardReport.list(),
        base44.entities.SafetyPledge.list(),
      ]);
      const totalPts = txns.reduce((a, t) => a + t.points, 0);
      const attempts = await base44.entities.QuizAttempt.list();
      setStats({ employees: emps.length, points: totalPts, hazards: haz.length, pledges: pledges.length, quizzes: attempts.length });
      setEmployees(emps.sort((a, b) => (b.total_points || 0) - (a.total_points || 0)));
    }
    if (tab === 'hazards') {
      const haz = await base44.entities.HazardReport.list('-created_date', 100);
      setHazards(haz);
    }
    if (tab === 'quiz') {
      const qs = await base44.entities.QuizQuestion.list('day_number', 200);
      setQuestions(qs);
    }
    setLoading(false);
  };

  const approveHazard = async (hazard) => {
    const pts = 50;
    await base44.entities.HazardReport.update(hazard.id, { status: 'approved', points_awarded: pts, admin_feedback: feedback[hazard.id] || 'Great spot! Well done.' });
    const emps = await base44.entities.Employee.filter({ id: hazard.employee_id });
    if (emps.length > 0) {
      const emp = emps[0];
      await base44.entities.Employee.update(emp.id, { total_points: (emp.total_points || 0) + pts, bonus_spins: (emp.bonus_spins || 0) + 2 });
      await base44.entities.PointTransaction.create({ employee_id: emp.id, employee_name: emp.name, site: emp.site, team: emp.team, points: pts, reason: 'Hazard Approved', activity_type: 'hazard' });
    }
    setHazards(h => h.map(x => x.id === hazard.id ? { ...x, status: 'approved', points_awarded: pts } : x));
  };

  const rejectHazard = async (hazard) => {
    await base44.entities.HazardReport.update(hazard.id, { status: 'rejected', admin_feedback: feedback[hazard.id] || 'Thank you for reporting. More detail needed.' });
    setHazards(h => h.map(x => x.id === hazard.id ? { ...x, status: 'rejected' } : x));
  };

  const addQuestion = async () => {
    if (!newQ.question || !newQ.option_a || !newQ.option_b) return;
    const q = await base44.entities.QuizQuestion.create(newQ);
    setQuestions(qs => [...qs, q]);
    setNewQ({ day_number: 1, question: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_answer: 'a', explanation: '', points: 10 });
  };

  const markWinner = async (emp, category) => {
    await base44.entities.Employee.update(emp.id, { is_winner: true, winner_category: category, certificate_generated: true });
    setEmployees(es => es.map(e => e.id === emp.id ? { ...e, is_winner: true, winner_category: category } : e));
  };

  const CARD_STATS = [
    { label: 'Participants', value: stats.employees, icon: '👥', color: 'bg-blue-50 border-blue-200' },
    { label: 'Total Points', value: stats.points.toLocaleString(), icon: '⚡', color: 'bg-[#7AC143]/10 border-[#7AC143]/30' },
    { label: 'Hazards Reported', value: stats.hazards, icon: '⚠️', color: 'bg-orange-50 border-orange-200' },
    { label: 'Pledges Made', value: stats.pledges, icon: '✍️', color: 'bg-pink-50 border-pink-200' },
    { label: 'Quiz Completions', value: stats.quizzes, icon: '🧠', color: 'bg-purple-50 border-purple-200' },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="hero-gradient text-white px-4 pt-10 pb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-[#7AC143] flex items-center justify-center shadow-lg">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="text-[10px] font-bold tracking-widest text-[#7AC143] uppercase">EHS Admin Panel</div>
            <div className="text-xs text-white/60">Safety Champions · August 2026</div>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-black text-white">Admin Dashboard</h1>
          <button
            onClick={() => { localStorage.removeItem('safety_admin_mode'); window.location.href = '/'; }}
            className="text-xs text-white/60 hover:text-white bg-white/10 px-3 py-1.5 rounded-full"
          >
            ← Exit Admin
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto bg-muted mx-4 mt-4 rounded-xl p-1 gap-1 no-scrollbar">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`flex-shrink-0 px-3 py-2 rounded-lg text-xs font-bold transition-all ${tab === t.id ? 'bg-white text-[#1A4731] shadow-sm' : 'text-muted-foreground'}`}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="px-4 py-4 pb-8">
        {loading ? (
          <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-[#7AC143] border-t-transparent rounded-full animate-spin" /></div>
        ) : tab === 'dashboard' ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {CARD_STATS.map(s => (
                <div key={s.label} className={`rounded-2xl border p-4 ${s.color}`}>
                  <div className="text-2xl mb-1">{s.icon}</div>
                  <div className="text-2xl font-black text-foreground">{s.value}</div>
                  <div className="text-xs text-muted-foreground">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-border p-4 shadow-sm">
              <p className="text-sm font-black text-[#1A4731] mb-3">Top 10 Employees</p>
              <div className="space-y-2">
                {employees.slice(0, 10).map((e, i) => (
                  <div key={e.id} className="flex items-center gap-3 py-2 border-b border-border last:border-0">
                    <span className="text-sm font-black w-5 text-center">{i + 1}</span>
                    <div className="w-7 h-7 rounded-full bg-[#1A4731] flex items-center justify-center text-white text-xs font-black flex-shrink-0">{e.name?.[0]}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold truncate">{e.name}</p>
                      <p className="text-[10px] text-muted-foreground">{e.site}</p>
                    </div>
                    <span className="text-sm font-black text-[#7AC143]">{(e.total_points || 0).toLocaleString()} pts</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : tab === 'hazards' ? (
          <div className="space-y-3">
            <div className="flex gap-2 text-xs font-bold">
              <span className="bg-orange-100 text-orange-600 px-2 py-1 rounded-full">{hazards.filter(h => h.status === 'pending').length} Pending</span>
              <span className="bg-green-100 text-green-600 px-2 py-1 rounded-full">{hazards.filter(h => h.status === 'approved').length} Approved</span>
            </div>
            {hazards.map(h => (
              <div key={h.id} className="bg-white rounded-2xl border border-border p-4 shadow-sm">
                {h.photo_url && <img src={h.photo_url} alt="" className="w-full h-36 object-cover rounded-xl mb-3" />}
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 rounded-full bg-[#1A4731] flex items-center justify-center text-white font-black text-xs">{h.employee_name?.[0]}</div>
                  <div>
                    <p className="text-xs font-bold">{h.employee_name} · {h.site}</p>
                    <p className="text-[10px] text-muted-foreground">📍 {h.location_detail || 'No location'}</p>
                  </div>
                  <span className={`ml-auto text-xs font-bold px-2 py-0.5 rounded-full ${h.status === 'approved' ? 'bg-green-100 text-green-600' : h.status === 'rejected' ? 'bg-red-100 text-red-500' : 'bg-orange-100 text-orange-600'}`}>{h.status}</span>
                </div>
                <p className="text-sm text-foreground mb-3">{h.description}</p>
                {h.status === 'pending' && (
                  <>
                    <Input placeholder="Feedback to employee (optional)" value={feedback[h.id] || ''} onChange={e => setFeedback(f => ({ ...f, [h.id]: e.target.value }))} className="mb-2 rounded-xl text-xs h-9" />
                    <div className="flex gap-2">
                      <Button onClick={() => approveHazard(h)} className="flex-1 h-9 bg-[#7AC143] hover:bg-[#6aad39] text-white rounded-xl text-xs font-bold">
                        <CheckCircle className="w-3.5 h-3.5 mr-1" /> Approve (+50 pts)
                      </Button>
                      <Button onClick={() => rejectHazard(h)} variant="outline" className="flex-1 h-9 text-red-500 border-red-200 rounded-xl text-xs font-bold">
                        <XCircle className="w-3.5 h-3.5 mr-1" /> Reject
                      </Button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        ) : tab === 'quiz' ? (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-border p-4 shadow-sm">
              <p className="text-sm font-black text-[#1A4731] mb-3">Add New Question</p>
              <div className="space-y-3">
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="text-xs font-bold text-muted-foreground mb-1 block">Day</label>
                    <Select value={String(newQ.day_number)} onValueChange={v => setNewQ(q => ({ ...q, day_number: Number(v) }))}>
                      <SelectTrigger className="rounded-xl h-9"><SelectValue /></SelectTrigger>
                      <SelectContent>{Array.from({ length: 14 }, (_, i) => <SelectItem key={i + 1} value={String(i + 1)}>Day {i + 1}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="flex-1">
                    <label className="text-xs font-bold text-muted-foreground mb-1 block">Points</label>
                    <Input type="number" value={newQ.points} onChange={e => setNewQ(q => ({ ...q, points: Number(e.target.value) }))} className="rounded-xl h-9" />
                  </div>
                </div>
                <Textarea placeholder="Question text" value={newQ.question} onChange={e => setNewQ(q => ({ ...q, question: e.target.value }))} className="rounded-xl text-sm min-h-[70px]" />
                {['a', 'b', 'c', 'd'].map(opt => (
                  <div key={opt} className="flex gap-2 items-center">
                    <button onClick={() => setNewQ(q => ({ ...q, correct_answer: opt }))} className={`w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center text-xs font-black border-2 transition-all ${newQ.correct_answer === opt ? 'bg-[#7AC143] border-[#7AC143] text-white' : 'border-border text-muted-foreground'}`}>{opt.toUpperCase()}</button>
                    <Input placeholder={`Option ${opt.toUpperCase()}`} value={newQ[`option_${opt}`]} onChange={e => setNewQ(q => ({ ...q, [`option_${opt}`]: e.target.value }))} className="rounded-xl h-9 text-sm" />
                  </div>
                ))}
                <Input placeholder="Explanation (optional)" value={newQ.explanation} onChange={e => setNewQ(q => ({ ...q, explanation: e.target.value }))} className="rounded-xl h-9 text-sm" />
                <Button onClick={addQuestion} className="w-full h-10 bg-[#1A4731] text-white rounded-xl font-bold text-sm">
                  <Plus className="w-4 h-4 mr-1" /> Add Question
                </Button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-border p-4 shadow-sm">
              <p className="text-sm font-black text-[#1A4731] mb-3">{questions.length} Questions Added</p>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {questions.map(q => (
                  <div key={q.id} className="border border-border rounded-xl p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs bg-[#1A4731] text-white px-2 py-0.5 rounded-full font-bold">Day {q.day_number}</span>
                      <span className="text-xs text-[#7AC143] font-bold">+{q.points} pts</span>
                    </div>
                    <p className="text-xs text-foreground">{q.question}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : tab === 'winners' ? (
          <div className="space-y-4">
            <div className="bg-[#1A4731] rounded-2xl p-4 text-white">
              <p className="font-black text-lg">🏆 Select Winners</p>
              <p className="text-sm text-white/70 mt-1">Award prizes and generate digital certificates for top performers.</p>
            </div>
            {employees.slice(0, 10).map((emp, i) => (
              <div key={emp.id} className="bg-white rounded-2xl border border-border p-4 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-xl font-black w-8 text-center">{i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span>
                  <div className="w-10 h-10 rounded-full bg-[#1A4731] flex items-center justify-center text-white font-black">{emp.name?.[0]}</div>
                  <div className="flex-1">
                    <p className="font-bold text-foreground">{emp.name}</p>
                    <p className="text-xs text-muted-foreground">{emp.site} · {emp.total_points || 0} pts</p>
                  </div>
                  {emp.is_winner && <span className="text-xs bg-[#7AC143] text-white px-2 py-0.5 rounded-full font-bold">✅ Winner</span>}
                </div>
                {!emp.is_winner && (
                  <div className="flex gap-2 flex-wrap">
                    {['🥇 1st Place', '🥈 2nd Place', '🥉 3rd Place', '⭐ Special Recognition'].map(cat => (
                      <button key={cat} onClick={() => markWinner(emp, cat)} className="text-xs bg-[#1A4731]/10 hover:bg-[#1A4731] hover:text-white text-[#1A4731] font-bold px-3 py-1.5 rounded-full transition-all border border-[#1A4731]/30">
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
                {emp.is_winner && (
                  <div className="bg-[#7AC143]/10 rounded-xl p-3">
                    <p className="text-xs font-bold text-[#1A4731]">{emp.winner_category}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Certificate generated ✅ · Notify via email</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}