import { Shield } from 'lucide-react';

export default function AppHeader({ title, subtitle, employee }) {
  return (
    <div className="hero-gradient text-white px-4 pt-10 pb-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-white/5 -translate-y-16 translate-x-16" />
      <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full bg-[#7AC143]/10 translate-y-8 -translate-x-8" />
      <div className="relative flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl bg-[#7AC143] flex items-center justify-center shadow-lg flex-shrink-0">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="text-[10px] font-bold tracking-widest text-[#7AC143] uppercase">ProAmpac</div>
          <div className="text-xs text-white/60 -mt-0.5">Safety Champions · August 2026</div>
        </div>
      </div>
      <div className="relative">
        <h1 className="text-2xl font-black text-white leading-tight">{title}</h1>
        {subtitle && <p className="text-sm text-white/70 mt-1">{subtitle}</p>}
        {employee && <p className="text-sm text-[#7AC143] font-semibold mt-1">👋 Hey, {employee.name}!</p>}
      </div>
    </div>
  );
}