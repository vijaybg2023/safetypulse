import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import { base44 } from '@/api/base44Client';

import Onboarding from './pages/Onboarding';
import Home from './pages/Home';
import Quiz from './pages/Quiz';
import Hazard from './pages/Hazard';
import Spin from './pages/Spin';
import Pledge from './pages/Pledge';
import Leaderboard from './pages/Leaderboard';
import Calendar from './pages/Calendar';
import Winners from './pages/Winners';
import Admin from './pages/Admin';

function SafetyApp() {
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const init = async () => {
      const adminMode = localStorage.getItem('safety_admin_mode');
      if (adminMode === 'true') { setIsAdmin(true); setLoading(false); return; }
      const eid = localStorage.getItem('safety_employee_id');
      if (eid) {
        const emps = await base44.entities.Employee.filter({ id: eid });
        if (emps.length > 0) setEmployee(emps[0]);
      }
      setLoading(false);
    };
    init();
  }, []);

  if (loading) return (
    <div className="fixed inset-0 hero-gradient flex flex-col items-center justify-center">
      <div className="w-16 h-16 rounded-2xl bg-[#7AC143] flex items-center justify-center mb-4 shadow-2xl">
        <span className="text-3xl">🛡️</span>
      </div>
      <div className="w-8 h-8 border-4 border-[#7AC143] border-t-transparent rounded-full animate-spin mt-4" />
    </div>
  );

  if (isAdmin) return (
    <div className="min-h-screen bg-background max-w-md mx-auto">
      <Routes>
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </div>
  );

  if (!employee) return (
    <Onboarding onComplete={(emp) => setEmployee(emp)} />
  );

  return (
    <div className="min-h-screen bg-background max-w-md mx-auto">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/quiz" element={<Quiz />} />
        <Route path="/hazard" element={<Hazard />} />
        <Route path="/spin" element={<Spin />} />
        <Route path="/pledge" element={<Pledge />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/winners" element={<Winners />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 hero-gradient flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#7AC143] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') return <UserNotRegisteredError />;
    if (authError.type === 'auth_required') { navigateToLogin(); return null; }
  }

  return <SafetyApp />;
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App