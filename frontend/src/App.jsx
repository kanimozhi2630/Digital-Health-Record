import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import Login from './pages/Login';
import RegisterWorker from './pages/RegisterWorker';
import RegisterDoctor from './pages/RegisterDoctor';
import DoctorDashboard from './pages/DoctorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import WorkerDashboard from './pages/WorkerDashboard';
import ProfileEdit from './pages/ProfileEdit';
import DoctorProfileEdit from './pages/DoctorProfileEdit';

// Shared Components
import Navbar from './components/Navbar';


const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;

  return children;
};

const LandingPage = () => (
  <div className="min-h-screen bg-white text-gray-900 overflow-x-hidden">
    <Navbar />

    {/* ── HERO ── */}
    <section className="relative min-h-screen flex items-center justify-center px-6 pt-24 pb-16 overflow-hidden">
      {/* Animated background orbs */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[120px] animate-orb1"></div>
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-teal-400/10 rounded-full blur-[100px] animate-orb2"></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px] animate-orb3"></div>
        {/* Grid overlay */}
        <div className="absolute inset-0 opacity-[0.03]" style={{backgroundImage:'linear-gradient(#009688 1px,transparent 1px),linear-gradient(90deg,#009688 1px,transparent 1px)',backgroundSize:'60px 60px'}}></div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 px-5 py-2 rounded-full text-sm font-semibold text-primary mb-8">
          <span className="w-2 h-2 bg-primary rounded-full animate-pulse"></span>
          Kerala's First Migrant Health Platform
        </div>

        <h1 className="text-5xl md:text-7xl font-black leading-tight tracking-tight mb-6 text-gray-900">
          Digital Health Records<br />
          <span className="text-primary">
            for Every Worker
          </span>
        </h1>

        <p className="text-lg md:text-xl text-gray-500 max-w-2xl mx-auto mb-12 leading-relaxed">
          A secure, role-based platform connecting migrant workers with doctors —
          medical history managed through QR technology and AI analytics.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-5 justify-center items-center mb-16">
          <a href="/register-worker"
            className="group relative bg-gradient-to-r from-primary to-teal-400 text-white font-bold px-10 py-5 rounded-2xl shadow-2xl shadow-primary/30 hover:scale-105 transition-all duration-300 flex items-center gap-3 text-lg w-72 justify-center">
            <span className="text-2xl">👷</span>
            <div className="text-left">
              <p className="text-xs font-normal opacity-80">For Migrant Workers</p>
              <p>Join as Worker</p>
            </div>
            <svg className="ml-auto group-hover:translate-x-1 transition-transform" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </a>
          <a href="/register-doctor"
            className="group relative bg-white border-2 border-gray-200 text-gray-800 font-bold px-10 py-5 rounded-2xl hover:border-primary hover:text-primary hover:scale-105 transition-all duration-300 flex items-center gap-3 text-lg w-72 justify-center shadow-lg">
            <span className="text-2xl">👨‍⚕️</span>
            <div className="text-left">
              <p className="text-xs font-normal text-gray-400">For Doctors</p>
              <p>Doctor Portal</p>
            </div>
            <svg className="ml-auto group-hover:translate-x-1 transition-transform" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </a>
        </div>

        <p className="text-gray-500 text-sm">
          Already have an account?{' '}
          <a href="/login" className="text-primary font-bold hover:underline">Sign in here →</a>
        </p>
      </div>

      {/* Floating stat cards */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-4 z-10 flex-wrap justify-center">
        {[
          { label: 'Encrypted Records', val: '100%', color: 'text-primary' },
          { label: 'Welfare Schemes', val: 'AWAZ', color: 'text-blue-500' },
          { label: 'QR Availability', val: '24/7', color: 'text-purple-500' },
        ].map(s => (
          <div key={s.label} className="bg-white border border-gray-200 shadow-md px-6 py-3 rounded-2xl text-center">
            <p className={`text-xl font-black ${s.color}`}>{s.val}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>
    </section>

    {/* ── HOW IT WORKS ── */}
    <section className="py-28 bg-gray-50 relative">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-20">
          <span className="text-primary font-bold uppercase tracking-widest text-sm">Simple & Fast</span>
          <h2 className="text-4xl md:text-5xl font-black mt-3 mb-4 text-gray-800">How It Works</h2>
          <p className="text-gray-500 max-w-xl mx-auto">Three simple steps to bring healthcare to every migrant worker in Kerala.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { step: '01', title: 'Register', desc: 'Workers and doctors register in minutes. Automated worker ID and QR code generated instantly.', icon: '📋', color: 'from-white to-primary/5', border: 'border-primary/20', step_color: 'text-primary' },
            { step: '02', title: 'Consult & Record', desc: 'Doctors scan QR codes at health camps and log treatments, diagnoses, and prescriptions securely.', icon: '🩺', color: 'from-white to-blue-50', border: 'border-blue-200', step_color: 'text-blue-500' },
            { step: '03', title: 'AI Analytics', desc: 'Admins gain real-time ML insights to identify hotspots, predict outbreaks, and plan medical camps efficiently.', icon: '🤖', color: 'from-white to-purple-50', border: 'border-purple-200', step_color: 'text-purple-500' },
          ].map(item => (
            <div key={item.step} className={`rounded-[32px] p-8 bg-gradient-to-br ${item.color} border ${item.border} hover:scale-[1.02] hover:shadow-xl transition-all duration-300 group shadow-sm`}>
              <div className="text-5xl mb-6">{item.icon}</div>
              <p className={`${item.step_color} font-black text-sm mb-2 tracking-widest`}>{item.step}</p>
              <h3 className="text-2xl font-black mb-3 text-gray-800">{item.title}</h3>
              <p className="text-gray-500 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* ── FEATURES ── */}
    <section className="py-28 bg-white relative">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-20">
          <span className="text-primary font-bold uppercase tracking-widest text-sm">Built For Impact</span>
          <h2 className="text-4xl md:text-5xl font-black mt-3 mb-4 text-gray-800">Everything You Need</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { icon: '🔐', title: 'Military-Grade Security', desc: 'AES-256 encrypted records with role-based access control for maximum data privacy.' },
            { icon: '📱', title: 'Instant QR Profiles', desc: 'Scan a QR code in emergencies to instantly access complete medical history.' },
            { icon: '🏥', title: 'Health Camp Management', desc: 'Admins organize and assign doctors to camps. Workers get notified of nearby camps.' },
            { icon: '🧠', title: 'AI Risk Prediction', desc: 'Machine learning models detect disease hotspots and alert health authorities proactively.' },
            { icon: '🛡️', title: 'AWAZ Scheme Integration', desc: 'Seamlessly linked to Kerala\'s AWAZ welfare scheme for migrant health insurance benefits.' },
            { icon: '📊', title: 'Real-Time Dashboard', desc: 'Live statistics for admins, doctors, and workers — everything visible at a glance.' },
          ].map(f => (
            <div key={f.title} className="bg-white border border-gray-100 rounded-[28px] p-8 hover:border-primary/30 hover:shadow-xl transition-all duration-300 group shadow-sm">
              <div className="text-4xl mb-5">{f.icon}</div>
              <h3 className="text-xl font-black mb-3 text-gray-800 group-hover:text-primary transition-colors">{f.title}</h3>
              <p className="text-gray-500 leading-relaxed text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* ── CTA BANNER ── */}
    <section className="py-24 px-6 bg-gray-50">
      <div className="max-w-4xl mx-auto bg-gradient-to-r from-primary via-teal-500 to-blue-600 rounded-[40px] p-16 text-center relative overflow-hidden shadow-2xl">
        <div className="absolute inset-0 opacity-10" style={{backgroundImage:'radial-gradient(circle at 30% 50%, white 0%, transparent 60%)'}}></div>
        <div className="relative z-10">
          <h2 className="text-4xl md:text-5xl font-black mb-6 leading-tight">Ready to Transform<br />Healthcare Access?</h2>
          <p className="text-white/80 text-lg mb-10 max-w-xl mx-auto">Join thousands of workers and doctors already using HealthDoc Pro across Kerala.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/register-worker" className="bg-white text-primary font-black px-10 py-4 rounded-2xl hover:scale-105 transition shadow-xl text-lg">
              Get Started Free →
            </a>
            <a href="/login" className="bg-white/20 border border-white/30 text-white font-bold px-10 py-4 rounded-2xl hover:bg-white/30 transition text-lg">
              Sign In
            </a>
          </div>
        </div>
      </div>
    </section>

    {/* ── FOOTER ── */}
    <footer className="bg-gray-800 border-t border-gray-700 py-12 px-6 text-white">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 000 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
            </svg>
          </div>
          <span className="font-black text-lg">HealthDoc Pro</span>
        </div>
        <p className="text-gray-400 text-sm">© 2026 HealthDoc Pro • Built for Kerala's Migrant Workers</p>
        <div className="flex gap-6 text-sm text-gray-400">
          <a href="/login" className="hover:text-primary transition">Login</a>
          <a href="/register-worker" className="hover:text-primary transition">Workers</a>
          <a href="/register-doctor" className="hover:text-primary transition">Doctors</a>
        </div>
      </div>
    </footer>

    <style>{`
      @keyframes orb1 { 0%,100%{transform:translate(0,0) scale(1);} 50%{transform:translate(40px,-30px) scale(1.1);} }
      @keyframes orb2 { 0%,100%{transform:translate(0,0) scale(1);} 50%{transform:translate(-30px,40px) scale(1.15);} }
      @keyframes orb3 { 0%,100%{transform:translate(0,0) scale(1);} 50%{transform:translate(20px,20px) scale(0.9);} }
      .animate-orb1 { animation: orb1 10s ease-in-out infinite; }
      .animate-orb2 { animation: orb2 13s ease-in-out infinite; }
      .animate-orb3 { animation: orb3 8s ease-in-out infinite; }
    `}</style>
  </div>
);

const DashboardRedirect = () => {
  const { user } = useAuth();
  if (!user) return <LandingPage />;
  if (user.role === 'Admin') return <Navigate to="/admin-dashboard" />;
  if (user.role === 'Doctor') return <Navigate to="/doctor-dashboard" />;
  if (user.role === 'MigrantWorker') return <Navigate to="/worker-dashboard" />;
  return <Navigate to="/" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<DashboardRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register-worker" element={<RegisterWorker />} />
          <Route path="/register-doctor" element={<RegisterDoctor />} />
          
          <Route 
            path="/profile-edit" 
            element={
              <ProtectedRoute roles={['MigrantWorker']}>
                <ProfileEdit />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/doctor-profile-edit" 
            element={
              <ProtectedRoute roles={['Doctor']}>
                <DoctorProfileEdit />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/doctor-dashboard" 
            element={
              <ProtectedRoute roles={['Doctor', 'Admin']}>
                <DoctorDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin-dashboard" 
            element={
              <ProtectedRoute roles={['Admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/worker-dashboard" 
            element={
              <ProtectedRoute roles={['MigrantWorker']}>
                <WorkerDashboard />
              </ProtectedRoute>
            } 
          />
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
