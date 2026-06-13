import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Shield, ChevronRight, MapPin, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const SITES = [
  'Cincinnati, OH', 'Chicago, IL', 'Dallas, TX', 'Atlanta, GA',
  'Los Angeles, CA', 'Charlotte, NC', 'Philadelphia, PA', 'Detroit, MI',
  'Columbus, OH', 'Memphis, TN'
];

const TEAMS = [
  'Operations', 'Maintenance', 'Quality', 'Health & Safety',
  'Logistics', 'Engineering', 'Production', 'Administration', 'Warehouse', 'HR'
];

export default function Onboarding({ onComplete }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: '', email: '', site: '', team: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleNext = () => {
    if (step === 1 && !form.name.trim()) { setError('Please enter your name'); return; }
    setError('');
    setStep(2);
  };

  const handleSubmit = async () => {
    if (!form.site || !form.team) { setError('Please select your site and team'); return; }
    setLoading(true);
    const employee = await base44.entities.Employee.create({
      ...form,
      total_points: 0,
      quiz_streak: 0,
      bonus_spins: 0,
      badges: [],
      joined_programme: true,
    });
    localStorage.setItem('safety_employee_id', employee.id);
    onComplete(employee);
  };

  return (
    <div className="min-h-screen hero-gradient flex flex-col items-center justify-center px-6 py-12">
      {/* Logo */}
      <div className="mb-8 flex flex-col items-center gap-3">
        <div className="w-20 h-20 rounded-3xl bg-[#7AC143] flex items-center justify-center shadow-2xl">
          <Shield className="w-10 h-10 text-white" />
        </div>
        <div className="text-center">
          <div className="text-[11px] font-bold tracking-widest text-[#7AC143] uppercase mb-1">ProAmpac</div>
          <h1 className="text-3xl font-black text-white">Safety<br />Champions</h1>
          <p className="text-white/60 text-sm mt-1">August 2026 · Two-Week Programme</p>
        </div>
      </div>

      {/* Card */}
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6">
        {step === 1 ? (
          <>
            <h2 className="text-xl font-black text-[#1A4731] mb-1">Welcome!</h2>
            <p className="text-sm text-muted-foreground mb-6">Let's get you set up for the safety programme.</p>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#1A4731] uppercase tracking-wider mb-1.5 block">Your Full Name</label>
                <Input
                  placeholder="e.g. Sarah Johnson"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="rounded-xl h-12 text-base"
                  onKeyDown={e => e.key === 'Enter' && handleNext()}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#1A4731] uppercase tracking-wider mb-1.5 block">Work Email (optional)</label>
                <Input
                  placeholder="you@proampac.com"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  className="rounded-xl h-12 text-base"
                  type="email"
                />
              </div>
              {error && <p className="text-sm text-red-500">{error}</p>}
              <Button onClick={handleNext} className="w-full h-12 bg-[#1A4731] hover:bg-[#15392a] text-white rounded-xl font-bold text-base">
                Continue <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </>
        ) : (
          <>
            <h2 className="text-xl font-black text-[#1A4731] mb-1">Your Location</h2>
            <p className="text-sm text-muted-foreground mb-6">Tell us which site and team you're part of.</p>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#1A4731] uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> Your Site / Plant
                </label>
                <Select value={form.site} onValueChange={v => setForm(f => ({ ...f, site: v }))}>
                  <SelectTrigger className="rounded-xl h-12 text-base">
                    <SelectValue placeholder="Select your site..." />
                  </SelectTrigger>
                  <SelectContent>
                    {SITES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#1A4731] uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <Users className="w-3 h-3" /> Your Team
                </label>
                <Select value={form.team} onValueChange={v => setForm(f => ({ ...f, team: v }))}>
                  <SelectTrigger className="rounded-xl h-12 text-base">
                    <SelectValue placeholder="Select your team..." />
                  </SelectTrigger>
                  <SelectContent>
                    {TEAMS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {error && <p className="text-sm text-red-500">{error}</p>}
              <Button onClick={handleSubmit} disabled={loading} className="w-full h-12 bg-[#7AC143] hover:bg-[#6aad39] text-white rounded-xl font-bold text-base">
                {loading ? 'Joining...' : "Let's Go! 🚀"}
              </Button>
              <button onClick={() => setStep(1)} className="w-full text-sm text-muted-foreground text-center">← Back</button>
            </div>
          </>
        )}
      </div>

      {/* Info pills */}
      <div className="flex gap-3 mt-8 flex-wrap justify-center">
        {['Daily Quizzes', 'Spin & Win', 'Hazard Spotter', 'Leaderboard'].map(f => (
          <span key={f} className="bg-white/10 text-white text-xs font-medium px-3 py-1.5 rounded-full">{f}</span>
        ))}
      </div>
    </div>
  );
}