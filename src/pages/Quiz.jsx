import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import AppHeader from '@/components/AppHeader';
import BottomNav from '@/components/BottomNav';
import Confetti from '@/components/Confetti';
import { CheckCircle, XCircle, Shield, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';

const TODAY_DAY = (() => {
  const start = new Date('2026-08-01');
  const now = new Date();
  const diff = Math.floor((now - start) / 86400000) + 1;
  return Math.max(1, Math.min(14, diff));
})();

// Sample fallback questions if none in DB
const FALLBACK = [
  { id: 'f1', question: 'Which PPE is mandatory in all production areas?', option_a: 'Safety glasses only', option_b: 'Hard hat only', option_c: 'Safety glasses, hard hat & steel-toed boots', option_d: 'Gloves only', correct_answer: 'c', explanation: 'All three items are mandatory in production areas at all times.', points: 10 },
  { id: 'f2', question: 'What should you do if you spot a near miss?', option_a: 'Ignore it if no one was hurt', option_b: 'Report it immediately to your supervisor', option_c: 'Wait until end of shift to mention it', option_d: 'Handle it yourself without reporting', correct_answer: 'b', explanation: 'Near misses must be reported immediately to prevent future incidents.', points: 10 },
  { id: 'f3', question: 'How often should fire extinguishers be inspected?', option_a: 'Every 5 years', option_b: 'Once a year', option_c: 'Monthly', option_d: 'Only after use', correct_answer: 'c', explanation: 'Fire extinguishers require monthly visual inspections to ensure they are operational.', points: 10 },
];

export default function Quiz() {
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [alreadyDone, setAlreadyDone] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [loading, setLoading] = useState(true);
  const [employee, setEmployee] = useState(null);

  useEffect(() => {
    const init = async () => {
      const eid = localStorage.getItem('safety_employee_id');
      if (eid) {
        const emps = await base44.entities.Employee.filter({ id: eid });
        if (emps.length > 0) setEmployee(emps[0]);

        const today = new Date().toISOString().split('T')[0];
        const attempts = await base44.entities.QuizAttempt.filter({ employee_id: eid, day_number: TODAY_DAY });
        if (attempts.length > 0) { setAlreadyDone(true); setLoading(false); return; }
      }
      const qs = await base44.entities.QuizQuestion.filter({ day_number: TODAY_DAY });
      setQuestions(qs.length > 0 ? qs : FALLBACK);
      setLoading(false);
    };
    init();
  }, []);

  const handleSelect = (key) => {
    if (answered) return;
    setSelected(key);
    setAnswered(true);
    const q = questions[current];
    if (key === q.correct_answer) setScore(s => s + (q.points || 10));
  };

  const handleNext = async () => {
    if (current < questions.length - 1) {
      setCurrent(c => c + 1);
      setSelected(null);
      setAnswered(false);
    } else {
      // Finish quiz
      setDone(true);
      const perfect = score + (selected === questions[current].correct_answer ? (questions[current].points || 10) : 0);
      if (perfect === questions.reduce((a, q) => a + (q.points || 10), 0)) setShowConfetti(true);

      const eid = localStorage.getItem('safety_employee_id');
      if (eid) {
        const totalEarned = score;
        const streakBonus = (employee?.quiz_streak || 0) >= 2 ? 5 : 0;
        const totalPts = totalEarned + streakBonus;

        await base44.entities.QuizAttempt.create({ employee_id: eid, day_number: TODAY_DAY, score: totalEarned, total_possible: questions.reduce((a, q) => a + (q.points || 10), 0), completed_at: new Date().toISOString() });
        await base44.entities.PointTransaction.create({ employee_id: eid, employee_name: employee?.name || '', site: employee?.site || '', team: employee?.team || '', points: totalPts, reason: `Day ${TODAY_DAY} Quiz`, activity_type: 'quiz' });

        const newStreak = (employee?.quiz_streak || 0) + 1;
        const newBonusSpins = (employee?.bonus_spins || 0) + 1;
        await base44.entities.Employee.update(eid, {
          total_points: (employee?.total_points || 0) + totalPts,
          quiz_streak: newStreak,
          last_quiz_date: new Date().toISOString().split('T')[0],
          bonus_spins: newBonusSpins,
        });
      }
    }
  };

  const q = questions[current];
  const opts = q ? [
    { key: 'a', text: q.option_a },
    { key: 'b', text: q.option_b },
    { key: 'c', text: q.option_c },
    { key: 'd', text: q.option_d },
  ].filter(o => o.text) : [];

  if (loading) return (
    <div className="min-h-screen bg-background pb-24">
      <AppHeader title="Daily Quiz" subtitle="Loading today's questions..." />
      <div className="flex items-center justify-center h-48">
        <div className="w-8 h-8 border-4 border-[#7AC143] border-t-transparent rounded-full animate-spin" />
      </div>
      <BottomNav />
    </div>
  );

  if (alreadyDone) return (
    <div className="min-h-screen bg-background pb-24">
      <AppHeader title="Daily Quiz" subtitle="Come back tomorrow!" />
      <div className="px-4 py-8 text-center">
        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-[#7AC143]/10 flex items-center justify-center">
          <CheckCircle className="w-10 h-10 text-[#7AC143]" />
        </div>
        <h2 className="text-xl font-black text-[#1A4731] mb-2">Already completed!</h2>
        <p className="text-muted-foreground text-sm">You've done today's quiz. Come back tomorrow for a new challenge. Keep that streak going! 🔥</p>
        <div className="mt-4 inline-flex items-center gap-1 bg-orange-100 text-orange-600 text-sm font-bold px-3 py-1.5 rounded-full">
          🔥 {employee?.quiz_streak || 0}-day streak
        </div>
      </div>
      <BottomNav />
    </div>
  );

  if (done) return (
    <div className="min-h-screen bg-background pb-24">
      <Confetti active={showConfetti} />
      <AppHeader title="Quiz Complete!" subtitle="Great work champion!" />
      <div className="px-4 py-8 text-center">
        <div className="animate-bounce-in">
          <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-[#7AC143] flex items-center justify-center shadow-xl">
            <span className="text-4xl">🏆</span>
          </div>
          <h2 className="text-2xl font-black text-[#1A4731] mb-2">You scored {score} pts!</h2>
          <p className="text-muted-foreground text-sm mb-4">{score === questions.reduce((a, q) => a + (q.points || 10), 0) ? '🌟 Perfect score! Amazing!' : 'Great effort — keep learning!'}</p>
          <div className="bg-[#1A4731] text-white rounded-2xl p-4 mb-4">
            <p className="text-sm text-white/70">Bonus spin unlocked!</p>
            <p className="font-black text-lg">+1 Spin added 🎰</p>
          </div>
          <p className="text-xs text-muted-foreground">Come back tomorrow to keep your streak alive!</p>
        </div>
      </div>
      <BottomNav />
    </div>
  );

  if (!q) return null;

  return (
    <div className="min-h-screen bg-background pb-24">
      <AppHeader title="Daily Quiz" subtitle={`Day ${TODAY_DAY} · Question ${current + 1} of ${questions.length}`} />

      <div className="px-4 py-4 space-y-4">
        {/* Progress */}
        <div className="bg-white rounded-2xl p-4 border border-border shadow-sm">
          <div className="flex justify-between text-xs text-muted-foreground mb-2">
            <span>Progress</span><span>{current + 1} / {questions.length}</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-[#7AC143] rounded-full transition-all duration-500" style={{ width: `${((current + 1) / questions.length) * 100}%` }} />
          </div>
          <div className="mt-2 text-right text-sm font-bold text-[#7AC143]">{score} pts so far</div>
        </div>

        {/* Question */}
        <div className="bg-white rounded-2xl p-5 border border-border shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-[#1A4731] flex items-center justify-center">
              <Shield className="w-4 h-4 text-[#7AC143]" />
            </div>
            <span className="text-xs font-bold text-[#1A4731] uppercase tracking-wider">Safety Question</span>
          </div>
          <p className="text-base font-bold text-foreground leading-snug">{q.question}</p>
        </div>

        {/* Options */}
        <div className="space-y-3">
          {opts.map(({ key, text }) => {
            const isCorrect = key === q.correct_answer;
            const isSelected = key === selected;
            let cls = 'w-full bg-white rounded-2xl p-4 border-2 text-left flex items-center gap-3 transition-all duration-200 font-medium text-sm';
            if (!answered) cls += ' border-border hover:border-[#7AC143] active:scale-98';
            else if (isCorrect) cls += ' border-[#7AC143] bg-[#7AC143]/10';
            else if (isSelected && !isCorrect) cls += ' border-red-400 bg-red-50';
            else cls += ' border-border opacity-50';

            return (
              <button key={key} className={cls} onClick={() => handleSelect(key)}>
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black flex-shrink-0 ${answered && isCorrect ? 'bg-[#7AC143] text-white' : answered && isSelected ? 'bg-red-400 text-white' : 'bg-muted text-foreground'}`}>
                  {answered && isCorrect ? <CheckCircle className="w-4 h-4" /> : answered && isSelected ? <XCircle className="w-4 h-4" /> : key.toUpperCase()}
                </div>
                <span>{text}</span>
              </button>
            );
          })}
        </div>

        {/* Explanation */}
        {answered && q.explanation && (
          <div className="bg-[#1A4731]/5 border border-[#1A4731]/20 rounded-2xl p-4">
            <p className="text-xs font-bold text-[#1A4731] mb-1">💡 Did you know?</p>
            <p className="text-sm text-foreground">{q.explanation}</p>
          </div>
        )}

        {answered && (
          <Button onClick={handleNext} className="w-full h-12 bg-[#1A4731] hover:bg-[#15392a] text-white rounded-xl font-bold text-base">
            {current < questions.length - 1 ? 'Next Question →' : 'See My Score 🏆'}
          </Button>
        )}
      </div>

      <BottomNav />
    </div>
  );
}