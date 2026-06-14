import { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import AppHeader from '@/components/AppHeader';
import BottomNav from '@/components/BottomNav';
import Confetti from '@/components/Confetti';
import { Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SpinTrivia from '@/components/SpinTrivia';

const SEGMENTS = [
  { label: '5 pts', points: 5, color: '#1A4731', textColor: '#7AC143' },
  { label: '10 pts', points: 10, color: '#7AC143', textColor: '#fff' },
  { label: '20 pts', points: 20, color: '#2d6b35', textColor: '#7AC143' },
  { label: '5 pts', points: 5, color: '#1A4731', textColor: '#7AC143' },
  { label: '⭐ Star!', points: 0, color: '#FFD700', textColor: '#1A4731', isStar: true },
  { label: '50 pts', points: 50, color: '#7AC143', textColor: '#fff' },
  { label: '10 pts', points: 10, color: '#2d6b35', textColor: '#7AC143' },
  { label: '20 pts', points: 20, color: '#1A4731', textColor: '#7AC143' },
];

const NUM_SEGS = SEGMENTS.length;
const SEG_ANGLE = 360 / NUM_SEGS;

function drawWheel(canvas, rot) {
  const ctx = canvas.getContext('2d');
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const radius = cx - 10;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  SEGMENTS.forEach((seg, i) => {
    const startAngle = ((i * SEG_ANGLE - 90 + rot) * Math.PI) / 180;
    const endAngle = (((i + 1) * SEG_ANGLE - 90 + rot) * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = seg.color;
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(((i * SEG_ANGLE + SEG_ANGLE / 2 - 90 + rot) * Math.PI) / 180);
    ctx.textAlign = 'right';
    ctx.fillStyle = seg.textColor;
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.fillText(seg.label, radius - 12, 5);
    ctx.restore();
  });

  ctx.beginPath();
  ctx.arc(cx, cy, 28, 0, Math.PI * 2);
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.strokeStyle = '#1A4731';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#1A4731';
  ctx.font = 'bold 16px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('⚡', cx, cy);
}

export default function Spin() {
  const canvasRef = useRef(null);
  const rotationRef = useRef(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [employee, setEmployee] = useState(null);
  const [spinsLeft, setSpinsLeft] = useState(0);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trivia, setTrivia] = useState(null); // { segment, pending } when trivia is active
  const lastTickRef = useRef(0);

  const speakText = (text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.05;
    u.pitch = 1.1;
    u.volume = 0.9;
    window.speechSynthesis.speak(u);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) drawWheel(canvas, 0);
  }, []);

  useEffect(() => {
    const init = async () => {
      const eid = localStorage.getItem('safety_employee_id');
      if (eid) {
        const emps = await base44.entities.Employee.filter({ id: eid });
        if (emps.length > 0) {
          const emp = emps[0];
          setEmployee(emp);
          const today = new Date().toISOString().split('T')[0];
          const hadFreeSpin = emp.last_spin_date === today;
          setSpinsLeft((hadFreeSpin ? 0 : 1) + (emp.bonus_spins || 0));
        }
        const results = await base44.entities.SpinResult.filter({ employee_id: eid });
        setHistory(results.slice(-5).reverse());
      }
      setLoading(false);
    };
    init();
  }, []);

  const handleTriviaComplete = async ({ correct, points }) => {
    const seg = trivia.segment;
    const awardedPoints = correct ? seg.points : points;
    const isStar = seg.isStar && correct;
    const displayLabel = isStar ? '⭐ Safety Star' : `${awardedPoints} pts`;
    const eid = localStorage.getItem('safety_employee_id');
    const today = new Date().toISOString().split('T')[0];
    const isBonus = trivia.segment._isBonus;

    setResult({ label: displayLabel, points: awardedPoints, isStar, isCorrect: correct });
    if (awardedPoints >= 20 || isStar) setShowConfetti(true);

    // Voice feedback
    if (correct) {
      speakText('Well done! Points added to your total.');
    } else {
      speakText('Good try! Partial points awarded.');
    }

    // Save
    const newBonusSpins = isBonus ? Math.max(0, (employee.bonus_spins || 0) - 1) : employee.bonus_spins || 0;
    const badges = isStar ? [...(employee.badges || []), 'Safety Star'] : (employee.badges || []);

    await base44.entities.SpinResult.create({
      employee_id: eid, spin_date: today, result_label: displayLabel,
      points_won: awardedPoints, spin_type: isBonus ? 'bonus' : 'free',
    });

    if (awardedPoints > 0) {
      await base44.entities.PointTransaction.create({
        employee_id: eid, employee_name: employee.name, site: employee.site, team: employee.team,
        points: awardedPoints, reason: 'Spin & Win' + (correct ? '' : ' (partial)'), activity_type: 'spin',
      });
    }

    await base44.entities.Employee.update(eid, {
      total_points: (employee.total_points || 0) + awardedPoints,
      last_spin_date: today, bonus_spins: newBonusSpins, badges,
    });

    setEmployee(e => ({ ...e, total_points: (e.total_points || 0) + awardedPoints, bonus_spins: newBonusSpins, badges }));
    setHistory(h => [{ result_label: displayLabel, points_won: awardedPoints, spin_date: today }, ...h.slice(0, 4)]);
    setTrivia(null);
  };

  const handleSpin = () => {
    if (spinning || spinsLeft <= 0) return;
    setResult(null);
    setShowConfetti(false);
    setSpinning(true);

    const winIndex = Math.floor(Math.random() * NUM_SEGS);
    const extraSpins = 5 + Math.random() * 3;
    const targetDeg = extraSpins * 360 + (winIndex * SEG_ANGLE + SEG_ANGLE / 2);
    const startRot = rotationRef.current;
    const finalRot = startRot + targetDeg;
    const duration = 4000;
    const startTime = performance.now();

    const animate = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - t, 4);
      const cur = startRot + (finalRot - startRot) * ease;
      rotationRef.current = cur;
      const canvas = canvasRef.current;
      if (canvas) drawWheel(canvas, cur);

      // Haptic ticks as segments pass — roughly every SEG_ANGLE degrees
      const segmentsPassed = Math.floor((cur - startRot) / SEG_ANGLE);
      if (segmentsPassed > lastTickRef.current) {
        lastTickRef.current = segmentsPassed;
        if (navigator.vibrate) navigator.vibrate(15);
      }

      if (t < 1) {
        requestAnimationFrame(animate);
      } else {
        rotationRef.current = finalRot % 360;
        const won = SEGMENTS[winIndex];
        setSpinning(false);
        setSpinsLeft(prev => Math.max(0, prev - 1));

        // Haptic bump on landing
        if (navigator.vibrate) navigator.vibrate([30, 40, 30]);

        // Speak the segment
        const label = won.isStar ? 'a Safety Star badge!' : `${won.points} points!`;
        speakText(`You landed on ${label}. Answer this question to claim it!`);

        const isBonus = employee.bonus_spins > 0;
        // Show trivia overlay
        setTrivia({ segment: { ...won, _isBonus: isBonus }, winIndex, rotation: rotationRef.current });
      }
    };
    requestAnimationFrame(animate);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <Confetti active={showConfetti} duration={3000} />
      <AppHeader title="Spin & Win" subtitle="Spin the wheel, earn points!" />

      <div className="px-4 py-4 space-y-4">
        {/* Spins left */}
        <div className="bg-white rounded-2xl border border-border p-4 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs text-muted-foreground font-medium">Spins Available</p>
            <p className="text-3xl font-black text-[#1A4731]">{spinsLeft}</p>
            <p className="text-xs text-muted-foreground">Free spin daily + bonus from quiz & hazards</p>
          </div>
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-md ${spinsLeft > 0 ? 'bg-[#7AC143] animate-pulse-glow' : 'bg-muted'}`}>
            <Zap className={`w-7 h-7 ${spinsLeft > 0 ? 'text-white' : 'text-muted-foreground'}`} />
          </div>
        </div>

        {/* Wheel */}
        <div className="bg-white rounded-3xl border border-border p-4 shadow-sm flex flex-col items-center">
          <div className="mb-1">
            <div className="w-0 h-0 border-l-[10px] border-r-[10px] border-t-[20px] border-l-transparent border-r-transparent border-t-[#1A4731]" />
          </div>
          <canvas ref={canvasRef} width={280} height={280} className="rounded-full shadow-xl" />

          <Button
            onClick={handleSpin}
            disabled={spinning || spinsLeft <= 0}
            className={`mt-4 w-full h-12 rounded-xl font-black text-base ${spinsLeft > 0 ? 'bg-[#7AC143] hover:bg-[#6aad39] text-white' : 'bg-muted text-muted-foreground'}`}
          >
            {spinning ? '🎰 Spinning...' : spinsLeft > 0 ? '🎰 SPIN!' : 'No spins left today'}
          </Button>

          {spinsLeft === 0 && !spinning && (
            <p className="text-xs text-muted-foreground mt-2 text-center">Complete a quiz or submit a hazard to earn bonus spins!</p>
          )}
        </div>

        {/* Result */}
        {result && !spinning && (
          <div className={`animate-bounce-in rounded-2xl p-5 text-center ${result.isStar ? 'bg-yellow-400' : result.isCorrect === false ? 'bg-orange-500' : result.points >= 20 ? 'bg-[#7AC143]' : 'bg-[#1A4731]'} text-white shadow-xl`}>
            <p className="text-4xl mb-2">{result.isStar ? '⭐' : result.isCorrect === false ? '🤔' : '🎉'}</p>
            <p className="font-black text-2xl">{result.isStar ? 'Safety Star Badge!' : `+${result.points} points!`}</p>
            <p className="text-sm text-white/80 mt-1">
              {result.isStar ? 'You earned a Safety Star badge! 🌟' :
               result.isCorrect === false ? 'Partial credit — points added!' :
               'Correct answer — full reward!'}
            </p>
          </div>
        )}

        {/* History */}
        {history.length > 0 && (
          <div className="bg-white rounded-2xl border border-border p-4 shadow-sm">
            <p className="text-xs font-bold text-[#1A4731] uppercase tracking-wider mb-3">Recent Spins</p>
            <div className="space-y-2">
              {history.map((h, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground text-xs">{h.spin_date}</span>
                  <span className="font-bold text-[#7AC143]">{h.result_label}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {trivia && (
        <SpinTrivia segment={trivia.segment} onComplete={handleTriviaComplete} />
      )}

      <BottomNav />
    </div>
  );
}