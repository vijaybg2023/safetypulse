import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Check, X, Volume2 } from 'lucide-react';

const SPIN_TRIVIA = [
  { q: 'What does PPE stand for?', a: 'Personal Protective Equipment', o: ['Personal Protective Equipment', 'Public Protection Equipment', 'Primary Protection Endpoint', 'Protective Personnel Entry'] },
  { q: 'When should you report a near miss?', a: 'Immediately', o: ['At the end of the week', 'Immediately', 'Only if someone was hurt', 'Never'] },
  { q: 'What should you do if you spot a hazard?', a: 'Report it immediately', o: ['Ignore it', 'Report it immediately', 'Fix it yourself without telling anyone', 'Wait until your shift ends'] },
  { q: 'Which fire extinguisher is safe for electrical fires?', a: 'CO2', o: ['Water', 'Foam', 'CO2', 'None'] },
  { q: 'What is the correct way to lift a heavy box?', a: 'Bend your knees, keep your back straight', o: ['Bend at the waist', 'Bend your knees, keep your back straight', 'Lift quickly', 'Ask someone to do it always'] },
  { q: 'How many points of contact should you maintain on a ladder?', a: 'Three', o: ['One', 'Two', 'Three', 'Four'] },
  { q: 'What does a red safety sign mean?', a: 'Prohibition / Danger', o: ['Information', 'Prohibition / Danger', 'Warning', 'Safe route'] },
  { q: 'In an emergency, where should you go?', a: 'Designated muster point', o: ['Your car', 'Designated muster point', 'The canteen', 'Any exit'] },
  { q: 'What should you do with damaged PPE?', a: 'Replace it immediately', o: ['Keep using it', 'Replace it immediately', 'Tape it up', 'Wait for inspection day'] },
  { q: 'What is a safety data sheet (SDS)?', a: 'A document with chemical hazard info', o: ['A production report', 'A document with chemical hazard info', 'A cleaning schedule', 'An attendance form'] },
  { q: 'Who is responsible for safety at work?', a: 'Everyone', o: ['The EHS team', 'Managers only', 'Everyone', 'The government'] },
  { q: 'Why should machine guards never be removed?', a: 'They prevent access to dangerous moving parts', o: ['They look nice', 'They slow production intentionally', 'They prevent access to dangerous moving parts', 'Only new workers need them'] },
  { q: 'What should you do before using electrical equipment?', a: 'Inspect for damage', o: ['Use it right away', 'Inspect for damage', 'Wet your hands', 'Ask a friend to test it'] },
  { q: 'What does the green sign on an exit door mean?', a: 'Safe escape route', o: ['No entry', 'Danger zone', 'Safe escape route', 'Storage area'] },
  { q: 'How can you support a colleague\'s mental health?', a: 'Check in and listen', o: ['Ignore them', 'Check in and listen', 'Tell them to work harder', 'Report them to HR'] },
  { q: 'What is a lockout/tagout procedure for?', a: 'Ensuring machines are safely de-energised during maintenance', o: ['Saving electricity', 'Ensuring machines are safely de-energised during maintenance', 'Tracking production output', 'Locking the factory at night'] },
];

function shuffleArray(arr) {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function speak(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 1.05;
  u.pitch = 1.1;
  u.volume = 0.9;
  window.speechSynthesis.speak(u);
}

export default function SpinTrivia({ segment, onComplete }) {
  const [question, setQuestion] = useState(null);
  const [shuffledOptions, setShuffledOptions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const pick = SPIN_TRIVIA[Math.floor(Math.random() * SPIN_TRIVIA.length)];
    setQuestion(pick);
    setShuffledOptions(shuffleArray(pick.o));
    // Read the question aloud
    setTimeout(() => speak(pick.q), 400);
  }, []);

  const handleSelect = (option) => {
    if (revealed) return;
    setSelected(option);
    setRevealed(true);
    const isCorrect = option === question.a;

    if (navigator.vibrate) {
      navigator.vibrate(isCorrect ? [80, 50, 80, 50, 150] : [150, 100, 300]);
    }
    speak(isCorrect ? 'Correct! Great job!' : 'Not quite, but good effort!');

    setTimeout(() => {
      onComplete({ correct: isCorrect, points: isCorrect ? segment.points : Math.max(5, Math.floor(segment.points / 2)) });
    }, 2200);
  };

  if (!question) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-sm p-6 animate-bounce-in space-y-4 shadow-2xl">
        <div className="flex items-center gap-2">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${segment.isStar ? 'bg-yellow-400' : 'bg-[#7AC143]'}`}>
            {segment.isStar ? <span className="text-xl">⭐</span> : <Volume2 className="w-5 h-5 text-white" />}
          </div>
          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
              {segment.isStar ? 'Star Challenge' : 'Answer to claim your reward!'}
            </p>
            <p className="text-sm font-black text-[#1A4731]">
              {segment.isStar ? '⭐ Safety Star' : `${segment.points} points at stake`}
            </p>
          </div>
        </div>

        <p className="text-base font-bold text-foreground leading-snug">{question.q}</p>

        <div className="space-y-2">
          {shuffledOptions.map((opt, i) => {
            const isSelected = opt === selected;
            const isCorrectAnswer = opt === question.a;
            let style = 'bg-white border-border hover:border-[#7AC143]';
            if (revealed && isCorrectAnswer) style = 'bg-[#7AC143] border-[#7AC143] text-white';
            else if (revealed && isSelected && !isCorrectAnswer) style = 'bg-red-500 border-red-500 text-white';
            else if (revealed && !isSelected && !isCorrectAnswer) style = 'bg-muted border-border opacity-50';

            return (
              <button
                key={i}
                onClick={() => handleSelect(opt)}
                disabled={revealed}
                className={`w-full text-left px-4 py-3 rounded-xl border font-medium text-sm transition-all ${style}`}
              >
                <span className="flex items-center gap-2">
                  {revealed && isCorrectAnswer && <Check className="w-4 h-4 flex-shrink-0" />}
                  {revealed && isSelected && !isCorrectAnswer && <X className="w-4 h-4 flex-shrink-0" />}
                  {opt}
                </span>
              </button>
            );
          })}
        </div>

        {revealed && (selected === question.a ? (
          <div className="text-center text-[#7AC143] font-bold text-sm bg-[#7AC143]/10 rounded-xl py-2">
            ✅ Correct! You earned {segment.points} points!
          </div>
        ) : (
          <div className="text-center text-orange-500 font-bold text-sm bg-orange-50 rounded-xl py-2">
            ❌ Incorrect — but you still get {Math.max(5, Math.floor(segment.points / 2))} pts for trying!
          </div>
        ))}
      </div>
    </div>
  );
}