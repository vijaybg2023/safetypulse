import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

const PROGRAMME_START = new Date('2026-08-01T00:00:00');
const PROGRAMME_END = new Date('2026-08-14T23:59:59');

export default function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState(null);
  const [phase, setPhase] = useState('before');

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      if (now < PROGRAMME_START) {
        setPhase('before');
        setTimeLeft(PROGRAMME_START - now);
      } else if (now <= PROGRAMME_END) {
        setPhase('during');
        setTimeLeft(PROGRAMME_END - now);
      } else {
        setPhase('after');
        setTimeLeft(0);
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  if (phase === 'after') return (
    <div className="bg-[#7AC143]/10 rounded-2xl p-4 text-center border border-[#7AC143]/30">
      <p className="text-[#1A4731] font-bold">🏆 Programme Complete!</p>
    </div>
  );

  const d = timeLeft ? Math.floor(timeLeft / 86400000) : 0;
  const h = timeLeft ? Math.floor((timeLeft % 86400000) / 3600000) : 0;
  const m = timeLeft ? Math.floor((timeLeft % 3600000) / 60000) : 0;
  const s = timeLeft ? Math.floor((timeLeft % 60000) / 1000) : 0;
  const label = phase === 'before' ? 'Programme starts in' : 'Programme ends in';

  return (
    <div className="bg-[#1A4731] rounded-2xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <Clock className="w-4 h-4 text-[#7AC143]" />
        <span className="text-xs font-semibold text-white/70 uppercase tracking-wider">{label}</span>
      </div>
      <div className="flex items-center gap-2 justify-center">
        {[{ v: d, l: 'Days' }, { v: h, l: 'Hrs' }, { v: m, l: 'Min' }, { v: s, l: 'Sec' }].map(({ v, l }) => (
          <div key={l} className="flex flex-col items-center">
            <div className="bg-white/10 rounded-xl w-14 h-14 flex items-center justify-center">
              <span className="text-2xl font-black text-white">{String(v).padStart(2, '0')}</span>
            </div>
            <span className="text-[10px] text-white/50 mt-1 font-medium">{l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}