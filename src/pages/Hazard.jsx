import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import AppHeader from '@/components/AppHeader';
import BottomNav from '@/components/BottomNav';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Camera, CheckCircle, Clock, XCircle, Upload } from 'lucide-react';

export default function Hazard() {
  const [employee, setEmployee] = useState(null);
  const [myReports, setMyReports] = useState([]);
  const [approved, setApproved] = useState([]);
  const [form, setForm] = useState({ description: '', location_detail: '', photo_url: '' });
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [tab, setTab] = useState('report');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const eid = localStorage.getItem('safety_employee_id');
      if (eid) {
        const emps = await base44.entities.Employee.filter({ id: eid });
        if (emps.length > 0) setEmployee(emps[0]);
        const mine = await base44.entities.HazardReport.filter({ employee_id: eid });
        setMyReports(mine.sort((a, b) => new Date(b.created_date) - new Date(a.created_date)));
      }
      const approvedAll = await base44.entities.HazardReport.filter({ status: 'approved' });
      setApproved(approvedAll.slice(0, 10));
      setLoading(false);
    };
    init();
  }, [submitted]);

  const handlePhoto = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm(f => ({ ...f, photo_url: file_url }));
    setUploading(false);
  };

  const handleSubmit = async () => {
    if (!form.description.trim()) return;
    setSubmitting(true);
    const eid = localStorage.getItem('safety_employee_id');
    await base44.entities.HazardReport.create({
      employee_id: eid,
      employee_name: employee?.name || '',
      site: employee?.site || '',
      team: employee?.team || '',
      description: form.description,
      location_detail: form.location_detail,
      photo_url: form.photo_url,
      status: 'pending',
      points_awarded: 0,
    });
    setForm({ description: '', location_detail: '', photo_url: '' });
    setSubmitting(false);
    setSubmitted(s => !s);
    setTab('mine');
  };

  const statusBadge = (s) => {
    if (s === 'approved') return <span className="flex items-center gap-1 text-green-600 text-xs font-bold"><CheckCircle className="w-3 h-3" /> Approved</span>;
    if (s === 'rejected') return <span className="flex items-center gap-1 text-red-500 text-xs font-bold"><XCircle className="w-3 h-3" /> Rejected</span>;
    return <span className="flex items-center gap-1 text-orange-500 text-xs font-bold"><Clock className="w-3 h-3" /> Pending Review</span>;
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <AppHeader title="Hazard Spotter" subtitle="Report unsafe conditions & earn points" />

      {/* Tabs */}
      <div className="flex bg-muted mx-4 mt-4 rounded-xl p-1 gap-1">
        {['report', 'mine', 'wall'].map(t => (
          <button key={t} onClick={() => setTab(t)} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${tab === t ? 'bg-white text-[#1A4731] shadow-sm' : 'text-muted-foreground'}`}>
            {t === 'report' ? '📷 Report' : t === 'mine' ? '📋 My Reports' : '🏆 Safety Wall'}
          </button>
        ))}
      </div>

      <div className="px-4 py-4">
        {tab === 'report' && (
          <div className="space-y-4">
            <div className="bg-[#1A4731] rounded-2xl p-4 text-white">
              <p className="font-black text-lg">Spot a hazard?</p>
              <p className="text-sm text-white/70 mt-1">Submit a photo + description. Earn <span className="text-[#7AC143] font-bold">+50 points</span> when approved! Also unlocks <span className="text-[#7AC143] font-bold">+2 bonus spins</span>.</p>
            </div>

            {/* Photo upload */}
            <div>
              <label className="text-xs font-bold text-[#1A4731] uppercase tracking-wider block mb-2">Photo (optional but recommended)</label>
              <label className="block w-full border-2 border-dashed border-border rounded-2xl p-6 text-center cursor-pointer hover:border-[#7AC143] transition-colors">
                {form.photo_url ? (
                  <img src={form.photo_url} alt="Hazard" className="w-full h-40 object-cover rounded-xl" />
                ) : uploading ? (
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-6 h-6 border-2 border-[#7AC143] border-t-transparent rounded-full animate-spin" />
                    <span className="text-sm text-muted-foreground">Uploading...</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <Camera className="w-8 h-8" />
                    <span className="text-sm font-medium">Tap to add photo</span>
                    <span className="text-xs">Take a photo or choose from gallery</span>
                  </div>
                )}
                <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handlePhoto} />
              </label>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1A4731] uppercase tracking-wider block mb-2">What's the hazard? *</label>
              <Textarea
                placeholder="Describe the hazard clearly e.g. 'Wet floor near machine line 3 with no warning sign'"
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                className="rounded-xl min-h-[100px] text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#1A4731] uppercase tracking-wider block mb-2">Location in plant</label>
              <Input
                placeholder="e.g. Line 3, near exit B"
                value={form.location_detail}
                onChange={e => setForm(f => ({ ...f, location_detail: e.target.value }))}
                className="rounded-xl h-11"
              />
            </div>

            <Button onClick={handleSubmit} disabled={submitting || !form.description.trim()} className="w-full h-12 bg-[#7AC143] hover:bg-[#6aad39] text-white rounded-xl font-bold text-base">
              {submitting ? 'Submitting...' : '🚨 Submit Hazard Report'}
            </Button>
          </div>
        )}

        {tab === 'mine' && (
          <div className="space-y-3">
            <p className="text-sm font-bold text-muted-foreground mb-2">Your submitted reports</p>
            {myReports.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Camera className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No reports yet. Be the first to spot a hazard!</p>
              </div>
            ) : myReports.map(r => (
              <div key={r.id} className="bg-white rounded-2xl border border-border p-4 shadow-sm">
                {r.photo_url && <img src={r.photo_url} alt="" className="w-full h-32 object-cover rounded-xl mb-3" />}
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground flex-1">{r.description}</p>
                  {statusBadge(r.status)}
                </div>
                {r.location_detail && <p className="text-xs text-muted-foreground mt-1">📍 {r.location_detail}</p>}
                {r.admin_feedback && <div className="mt-2 bg-muted rounded-lg p-2 text-xs text-foreground"><span className="font-bold">EHS Feedback:</span> {r.admin_feedback}</div>}
                {r.status === 'approved' && <p className="text-xs text-[#7AC143] font-bold mt-2">✅ +{r.points_awarded} pts awarded!</p>}
              </div>
            ))}
          </div>
        )}

        {tab === 'wall' && (
          <div className="space-y-3">
            <div className="bg-[#7AC143]/10 border border-[#7AC143]/30 rounded-2xl p-3 text-center mb-2">
              <p className="text-sm font-bold text-[#1A4731]">🏆 Safety Actions Wall</p>
              <p className="text-xs text-muted-foreground">Approved hazards that are making our workplace safer!</p>
            </div>
            {approved.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm">No approved reports yet.</div>
            ) : approved.map(r => (
              <div key={r.id} className="bg-white rounded-2xl border border-[#7AC143]/30 p-4 shadow-sm">
                {r.photo_url && <img src={r.photo_url} alt="" className="w-full h-32 object-cover rounded-xl mb-3" />}
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 rounded-full bg-[#7AC143] flex items-center justify-center text-white font-black text-xs">{r.employee_name?.[0] || '?'}</div>
                  <div>
                    <p className="text-xs font-bold text-foreground">{r.employee_name}</p>
                    <p className="text-[10px] text-muted-foreground">{r.site}</p>
                  </div>
                  <span className="ml-auto text-xs font-bold text-[#7AC143]">✅ Fixed!</span>
                </div>
                <p className="text-sm text-foreground">{r.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}