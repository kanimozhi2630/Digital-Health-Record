import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  LayoutDashboard, Users, UserCheck, Tent, BarChart2, LogOut,
  Activity, Shield, Search, Plus, Trash2, CheckCircle, XCircle,
  Bell, ChevronRight, AlertTriangle, TrendingUp, Calendar, MapPin,
  Stethoscope, ClipboardList, X, Flame, Building2, AlertCircle
} from 'lucide-react';
import { MapContainer, TileLayer, CircleMarker, Popup, Tooltip } from 'react-leaflet';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

/* ─────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────── */
const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');

  // Data states
  const [stats, setStats] = useState({ workersCount: 0, doctorsCount: 0, verifiedDoctors: 0, campsCount: 0, activeCamps: 0, recordsCount: 0 });
  const [workers, setWorkers] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [camps, setCamps] = useState([]);
  const [analytics, setAnalytics] = useState({ byDistrict: {}, byDisease: {}, riskLevels: [] });
  const [workerRecords, setWorkerRecords] = useState(null);  // { worker, records }

  // UI states
  const [workerSearch, setWorkerSearch] = useState('');
  const [doctorSearch, setDoctorSearch] = useState('');
  const [newCamp, setNewCamp] = useState({ district: '', area: '', date: '' });
  const [campLoading, setCampLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  useEffect(() => { fetchStats(); }, []);
  useEffect(() => {
    if (activeTab === 'workers' || activeTab === 'migrants') fetchWorkers();
    if (activeTab === 'doctors' || activeTab === 'hospitals') fetchDoctors();
    if (activeTab === 'camps') fetchCamps();
    if (activeTab === 'analytics' || activeTab === 'hotspots') fetchAnalytics();
  }, [activeTab]);

  const showNotif = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3500);
  };

  // ── API Calls ──
  const fetchStats = async () => {
    try { const { data } = await axios.get('/api/admin/stats'); setStats(data); }
    catch (e) { console.error(e); }
  };
  const fetchWorkers = async () => {
    try { const { data } = await axios.get('/api/admin/workers'); setWorkers(data); }
    catch (e) { console.error(e); }
  };
  const fetchDoctors = async () => {
    try { const { data } = await axios.get('/api/admin/doctors'); setDoctors(data); }
    catch (e) { console.error(e); }
  };
  const fetchCamps = async () => {
    try { const { data } = await axios.get('/api/admin/camps'); setCamps(data); }
    catch (e) { console.error(e); }
  };
  const fetchAnalytics = async () => {
    try { const { data } = await axios.get('/api/admin/disease-data'); setAnalytics(data); }
    catch (e) { console.error(e); }
  };
  const fetchWorkerRecords = async (id) => {
    try { const { data } = await axios.get(`/api/admin/workers/${id}/records`); setWorkerRecords(data); }
    catch (e) { showNotif('Could not load health records', 'error'); }
  };
  const handleVerifyDoctor = async (id) => {
    try {
      const { data } = await axios.put(`/api/admin/verify-doctor/${id}`);
      showNotif(data.message);
      fetchDoctors();
    } catch (e) { showNotif('Verification failed', 'error'); }
  };
  const handleCreateCamp = async (e) => {
    e.preventDefault();
    setCampLoading(true);
    try {
      await axios.post('/api/admin/camps', newCamp);
      showNotif('Health camp created successfully!');
      setNewCamp({ district: '', area: '', date: '' });
      fetchCamps();
      fetchStats();
    } catch (e) { showNotif('Failed to create camp', 'error'); }
    finally { setCampLoading(false); }
  };
  const handleDeleteCamp = async (id) => {
    if (!window.confirm('Delete this camp?')) return;
    try {
      await axios.delete(`/api/admin/camps/${id}`);
      showNotif('Camp deleted');
      fetchCamps();
      fetchStats();
    } catch (e) { showNotif('Delete failed', 'error'); }
  };
  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans">

      {/* ── SIDEBAR ── */}
      <aside className="w-72 bg-white border-r border-gray-100 flex flex-col sticky top-0 h-screen z-20 shadow-sm">
        <div className="p-8 flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
            <Activity className="text-primary" size={24} />
          </div>
          <div>
            <h1 className="text-lg font-black text-gray-800 leading-tight">LifeTrax</h1>
            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Medical Management</p>
          </div>
        </div>

        <nav className="flex-grow px-4 space-y-1 mt-2">
          {[
            { id: 'dashboard', label: 'Dashboard',    icon: <LayoutDashboard size={20} /> },
            { id: 'migrants',  label: 'Migrants',      icon: <Users size={20} /> },
            { id: 'hospitals', label: 'Hospitals',     icon: <Building2 size={20} /> },
            { id: 'camps',     label: 'Medical Camps', icon: <Tent size={20} /> },
            { id: 'hotspots',  label: 'Hotspots',      icon: <Flame size={20} /> },
            { id: 'analytics', label: 'Analytics',     icon: <BarChart2 size={20} /> },
          ].map(item => (
            <SidebarItem key={item.id} {...item} active={activeTab === item.id} onClick={() => setActiveTab(item.id)} />
          ))}
        </nav>

        <div className="p-4 mt-auto space-y-3">
          <div className="bg-gray-50 p-4 rounded-2xl flex items-center gap-3 border border-gray-100">
            <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-black text-sm">AD</div>
            <div>
              <p className="text-sm font-bold text-gray-800">Admin</p>
              <p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Super User</p>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-xl transition font-bold text-sm">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <main className="flex-grow flex flex-col overflow-hidden">

        {/* Top Header */}
        <header className="bg-white/90 backdrop-blur-md sticky top-0 z-10 px-8 py-4 border-b border-gray-100 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-black text-gray-800 capitalize">
              {activeTab === 'dashboard' ? 'Dashboard Overview' :
               activeTab === 'migrants' ? 'Migrant Workers' :
               activeTab === 'hospitals' ? 'Registered Hospitals/Doctors' :
               activeTab === 'camps' ? 'Health Camps' :
               activeTab === 'hotspots' ? 'Health Hotspots' : 'Disease Analytics'}
            </h2>
            <p className="text-sm text-gray-400">Digital Health Record Management System</p>
          </div>
          <button className="p-2.5 text-gray-400 hover:text-primary transition bg-gray-50 rounded-xl">
            <Bell size={20} />
          </button>
        </header>

        {/* Notification Toast */}
        {notification && (
          <div className={`mx-8 mt-4 p-4 rounded-2xl flex items-center gap-3 font-bold text-sm shadow-lg ${
            notification.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'
          }`}>
            {notification.type === 'error' ? <XCircle size={20} /> : <CheckCircle size={20} />}
            {notification.msg}
          </div>
        )}

        <div className="p-8 space-y-8 overflow-y-auto flex-grow">

          {/* ────────────── DASHBOARD TAB ────────────── */}
          {activeTab === 'dashboard' && (
            <>
              {/* Hero Banner */}
              <div className="bg-gradient-to-r from-primary via-teal-500 to-emerald-500 rounded-[32px] p-10 text-white relative overflow-hidden shadow-2xl">
                <div className="relative z-10 flex justify-between items-center">
                  <div>
                    <p className="text-white/70 text-sm font-bold uppercase tracking-widest mb-2">Welcome back, Admin</p>
                    <h2 className="text-4xl font-black mb-2">Control Panel</h2>
                    <p className="text-white/80 max-w-md">Full oversight of workers, doctors, health camps, and disease analytics across Kerala.</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-center">
                    <div className="bg-white/20 px-6 py-4 rounded-2xl backdrop-blur-md">
                      <p className="text-3xl font-black">{stats.workersCount}</p>
                      <p className="text-xs text-white/70 uppercase tracking-wider mt-1">Workers</p>
                    </div>
                    <div className="bg-white/20 px-6 py-4 rounded-2xl backdrop-blur-md">
                      <p className="text-3xl font-black">{stats.doctorsCount}</p>
                      <p className="text-xs text-white/70 uppercase tracking-wider mt-1">Doctors</p>
                    </div>
                  </div>
                </div>
                <Activity className="absolute bottom-[-40px] right-10 text-white opacity-5" size={300} />
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard title="Total Workers"    value={stats.workersCount}    icon={Users}          color="bg-blue-500"    onClick={() => setActiveTab('workers')} />
                <StatCard title="Total Doctors"    value={stats.doctorsCount}    icon={Stethoscope}    color="bg-primary"     onClick={() => setActiveTab('doctors')} />
                <StatCard title="Verified Doctors" value={stats.verifiedDoctors} icon={UserCheck}      color="bg-emerald-500" onClick={() => setActiveTab('doctors')} />
                <StatCard title="Total Camps"      value={stats.campsCount}      icon={Tent}           color="bg-orange-500"  onClick={() => setActiveTab('camps')} />
                <StatCard title="Active Camps"     value={stats.activeCamps}     icon={MapPin}         color="bg-teal-500"    onClick={() => setActiveTab('camps')} />
                <StatCard title="Health Records"   value={stats.recordsCount}    icon={ClipboardList}  color="bg-purple-500"  onClick={() => setActiveTab('analytics')} />
              </div>

              {/* Quick Action Rows */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[
                  { label: 'Manage Workers',   desc: 'View and search all migrant workers', icon: <Users size={28} className="text-blue-500" />,    tab: 'workers' },
                  { label: 'Verify Doctors',   desc: 'Approve pending doctor registrations', icon: <UserCheck size={28} className="text-primary" />, tab: 'doctors' },
                  { label: 'Create Camp',      desc: 'Organize a new health camp event',     icon: <Tent size={28} className="text-orange-500" />,   tab: 'camps' },
                ].map(q => (
                  <button key={q.tab} onClick={() => setActiveTab(q.tab)}
                    className="bg-white p-6 rounded-[24px] border border-gray-100 shadow-sm hover:shadow-xl hover:border-primary/20 transition-all duration-300 text-left group flex items-center gap-5">
                    <div className="p-3 bg-gray-50 rounded-2xl group-hover:scale-110 transition-transform">{q.icon}</div>
                    <div>
                      <p className="font-black text-gray-800 group-hover:text-primary transition-colors">{q.label}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{q.desc}</p>
                    </div>
                    <ChevronRight size={18} className="ml-auto text-gray-300 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                  </button>
                ))}
              </div>
            </>
          )}

          {/* ────────────── MIGRANTS TAB ────────────── */}
          {(activeTab === 'workers' || activeTab === 'migrants') && (
            <div className="space-y-6">
              {workerRecords ? (
                /* Worker Detail View */
                <div className="space-y-6">
                  <button onClick={() => setWorkerRecords(null)} className="flex items-center gap-2 text-primary font-bold hover:underline">
                    ← Back to Workers
                  </button>
                  <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
                    <div className="bg-gradient-to-r from-primary to-teal-500 p-8 text-white">
                      <h3 className="text-3xl font-black">{workerRecords.worker.name}</h3>
                      <p className="opacity-70 font-mono mt-1">ID: {workerRecords.worker.workerId}</p>
                    </div>
                    <div className="p-8 grid grid-cols-2 md:grid-cols-4 gap-4 border-b border-gray-100">
                      {[
                        ['Phone', workerRecords.worker.phone],
                        ['District', workerRecords.worker.district],
                        ['Area', workerRecords.worker.area],
                        ['Employer', workerRecords.worker.employerDetails],
                      ].map(([k, v]) => (
                        <div key={k} className="bg-gray-50 p-4 rounded-2xl">
                          <p className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-1">{k}</p>
                          <p className="font-bold text-gray-800 text-sm">{v || '—'}</p>
                        </div>
                      ))}
                    </div>
                    <div className="p-8">
                      <h4 className="font-black text-gray-700 mb-5 flex items-center gap-2">
                        <ClipboardList size={18} className="text-primary" /> Health Records ({workerRecords.records.length})
                      </h4>
                      {workerRecords.records.length === 0 ? (
                        <p className="text-gray-400 italic text-center py-8">No health records yet.</p>
                      ) : (
                        <div className="space-y-4">
                          {workerRecords.records.map(r => (
                            <div key={r._id} className="border border-gray-100 rounded-2xl p-5 hover:shadow-md transition-all">
                              <div className="flex justify-between items-start mb-3">
                                <div>
                                  <span className="text-xs font-black text-primary uppercase tracking-wider">{r.diseaseType}</span>
                                  <p className="font-bold text-gray-800 mt-1">Dr. {r.doctor?.name || '—'}</p>
                                </div>
                                <span className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                              </div>
                              <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                                <p><strong>Symptoms:</strong> {r.symptoms || '—'}</p>
                                <p><strong>Diagnosis:</strong> {r.diagnosis || '—'}</p>
                                <p><strong>Medicine:</strong> {r.medicine || '—'}</p>
                                <p><strong>Notes:</strong> {r.notes || '—'}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                /* Workers List */
                <>
                  <div className="relative max-w-2xl">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                      type="text"
                      placeholder="Search by name or Worker ID..."
                      value={workerSearch}
                      onChange={e => setWorkerSearch(e.target.value)}
                      className="w-full pl-14 pr-5 py-4 bg-white rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/30 shadow-sm text-sm"
                    />
                  </div>
                  {workers.length === 0 ? (
                    <EmptyState icon={<Users size={64} />} text="No workers registered yet." />
                  ) : (
                    <div className="bg-white rounded-[28px] border border-gray-100 shadow-sm overflow-hidden">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b border-gray-100">
                          <tr>
                            {['Name', 'Worker ID', 'Phone', 'District', 'Area', 'Employer', 'Actions'].map(h => (
                              <th key={h} className="text-left px-6 py-4 font-black text-gray-500 text-xs uppercase tracking-wider">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                          {workers
                            .filter(w => w.name.toLowerCase().includes(workerSearch.toLowerCase()) || w.workerId.toLowerCase().includes(workerSearch.toLowerCase()))
                            .map(w => (
                              <tr key={w._id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4 font-bold text-gray-800">{w.name}</td>
                                <td className="px-6 py-4 font-mono text-xs text-gray-500">{w.workerId}</td>
                                <td className="px-6 py-4 text-gray-600">{w.phone}</td>
                                <td className="px-6 py-4 text-gray-600">{w.district || '—'}</td>
                                <td className="px-6 py-4 text-gray-600">{w.area || '—'}</td>
                                <td className="px-6 py-4 text-gray-600">{w.employerDetails || '—'}</td>
                                <td className="px-6 py-4">
                                  <button onClick={() => fetchWorkerRecords(w._id)}
                                    className="text-primary font-bold text-xs hover:underline flex items-center gap-1">
                                    View Records <ChevronRight size={14} />
                                  </button>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* ────────────── HOSPITALS TAB ────────────── */}
          {(activeTab === 'doctors' || activeTab === 'hospitals') && (
            <div className="space-y-6">
              <div className="relative max-w-2xl">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search doctors by name or hospital..."
                  value={doctorSearch}
                  onChange={e => setDoctorSearch(e.target.value)}
                  className="w-full pl-14 pr-5 py-4 bg-white rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/30 shadow-sm text-sm"
                />
              </div>

              {doctors.length === 0 ? (
                <EmptyState icon={<Stethoscope size={64} />} text="No doctors registered yet." />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {doctors
                    .filter(d => d.name.toLowerCase().includes(doctorSearch.toLowerCase()) || (d.hospitalName || '').toLowerCase().includes(doctorSearch.toLowerCase()))
                    .map(doctor => (
                      <div key={doctor._id} className="bg-white rounded-[28px] border border-gray-100 shadow-sm p-6 hover:shadow-xl transition-all duration-300 group">
                        <div className="flex items-center gap-4 mb-5">
                          <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center font-black text-primary text-lg group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                            {doctor.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <h3 className="font-black text-gray-800">{doctor.name}</h3>
                            <p className="text-xs text-primary font-bold uppercase tracking-wider">{doctor.hospitalName}</p>
                          </div>
                        </div>
                        <div className="space-y-2 text-sm text-gray-500 border-t border-gray-50 pt-4 mb-5">
                          <p>📍 {doctor.district || '—'}</p>
                          <p>📞 {doctor.phone || '—'}</p>
                          <p>🪪 Reg: {doctor.medicalRegistrationNumber}</p>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider ${
                            doctor.isVerified ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                            {doctor.isVerified ? '✓ Verified' : '⏳ Pending'}
                          </span>
                          <button
                            onClick={() => handleVerifyDoctor(doctor._id)}
                            className={`px-4 py-2 rounded-xl font-bold text-xs transition-all ${
                              doctor.isVerified
                                ? 'bg-red-50 text-red-600 hover:bg-red-100'
                                : 'bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20'
                            }`}
                          >
                            {doctor.isVerified ? 'Revoke' : 'Verify'}
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* ────────────── CAMPS TAB ────────────── */}
          {activeTab === 'camps' && (
            <div className="space-y-8">
              {/* Create Camp Form */}
              <div className="bg-white rounded-[28px] border border-gray-100 shadow-sm p-8">
                <h3 className="font-black text-gray-800 text-xl mb-6 flex items-center gap-2">
                  <Plus size={22} className="text-primary" /> Create New Health Camp
                </h3>
                <form onSubmit={handleCreateCamp} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input
                    placeholder="District *"
                    required
                    value={newCamp.district}
                    onChange={e => setNewCamp({ ...newCamp, district: e.target.value })}
                    className="px-5 py-3.5 bg-gray-50 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm font-medium"
                  />
                  <input
                    placeholder="Area *"
                    required
                    value={newCamp.area}
                    onChange={e => setNewCamp({ ...newCamp, area: e.target.value })}
                    className="px-5 py-3.5 bg-gray-50 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm font-medium"
                  />
                  <input
                    type="date"
                    required
                    value={newCamp.date}
                    onChange={e => setNewCamp({ ...newCamp, date: e.target.value })}
                    className="px-5 py-3.5 bg-gray-50 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm font-medium"
                  />
                  <button
                    type="submit"
                    disabled={campLoading}
                    className="md:col-span-3 w-full bg-primary text-white font-black py-4 rounded-2xl hover:bg-primary/90 transition shadow-xl shadow-primary/20 disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    <Tent size={18} /> {campLoading ? 'Creating...' : 'Launch Health Camp'}
                  </button>
                </form>
              </div>

              {/* Camps List */}
              <div>
                <h3 className="font-black text-gray-700 mb-4 text-lg">All Camps ({camps.length})</h3>
                {camps.length === 0 ? (
                  <EmptyState icon={<Tent size={64} />} text="No camps yet. Create one above!" />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {camps.map(camp => (
                      <div key={camp._id} className="bg-white rounded-[28px] border border-gray-100 shadow-sm p-6 hover:shadow-lg transition-all group border-l-4 border-l-primary">
                        <div className="flex justify-between items-start mb-4">
                          <div className="p-3 bg-primary/10 rounded-2xl text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                            <Tent size={24} />
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`px-3 py-1 rounded-full text-xs font-black uppercase ${
                              camp.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                            }`}>{camp.status || 'Active'}</span>
                            <button onClick={() => handleDeleteCamp(camp._id)}
                              className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                        <h4 className="font-black text-gray-800 text-lg">{camp.district}</h4>
                        <p className="text-gray-500 font-medium uppercase text-xs tracking-wider mb-3">{camp.area}</p>
                        <div className="flex items-center gap-2 text-primary font-bold text-sm bg-primary/5 px-3 py-2 rounded-xl w-fit">
                          <Calendar size={16} />
                          {new Date(camp.date).toLocaleDateString()}
                        </div>
                        {camp.assignedDoctors?.length > 0 && (
                          <p className="mt-3 text-xs text-gray-400">
                            👨‍⚕️ {camp.assignedDoctors.map(d => d.name || '—').join(', ')}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ────────────── HOTSPOTS TAB ────────────── */}
          {activeTab === 'hotspots' && (
            <div className="space-y-6">
              <header className="flex justify-between items-center mb-6">
                 <div>
                    <h3 className="text-2xl font-black text-gray-800">Health Hotspots</h3>
                    <p className="text-sm text-gray-400">Monitor and respond to health clusters and outbreak patterns</p>
                 </div>
                 <div className="flex gap-2">
                    <button className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-gray-50"><ClipboardList size={14}/> List View</button>
                    <button className="px-4 py-2 bg-primary text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-primary/20"><MapPin size={14}/> Map View</button>
                 </div>
              </header>

              {/* Hotspot Summary Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <HotspotStatCard label="Total Active Cases" value={analytics.records?.length || 0} icon={<AlertTriangle size={18}/>} color="text-red-500" />
                <HotspotStatCard label="Affected Population" value="0" icon={<Users size={18}/>} color="text-orange-500" />
                <HotspotStatCard label="Active Hotspots" value={analytics.riskLevels?.filter(r => r.risk !== 'Low').length || 0} icon={<MapPin size={18}/>} color="text-red-500" />
                <HotspotStatCard label="Critical Alerts" value={analytics.riskLevels?.filter(r => r.risk === 'High').length || 0} icon={<AlertCircle size={18}/>} color="text-red-600" />
              </div>

              {/* Map Container */}
              <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm p-2 overflow-hidden">
                <div className="p-4 border-b border-gray-50 text-center">
                    <h4 className="font-black text-gray-700 text-sm italic">Kerala Health Hotspots Map</h4>
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Interactive map showing health clusters across Kerala districts</p>
                </div>
                <div className="h-[500px] w-full relative z-[1]">
                  {analytics.riskLevels?.length > 0 ? (
                    <MapContainer 
                      key={`map-${analytics.riskLevels.length}`}
                      center={[9.8, 76.5]} 
                      zoom={7.5} 
                      style={{ height: '100%', width: '100%' }} 
                      zoomControl={false} 
                      preferCanvas={true}
                    >
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' />
                      {analytics.riskLevels.filter(loc => loc.coords && loc.coords.length === 2).map((loc, idx) => {
                        const color = loc.risk === 'High' ? '#ef4444' : loc.risk === 'Medium' ? '#f59e0b' : '#10b981';
                        return (
                          <React.Fragment key={`${idx}-${loc.district}`}>
                            {/* Outer Halo */}
                            <CircleMarker 
                              center={loc.coords}
                              radius={14 + (loc.count / 1.5)}
                              fillColor={color}
                              color={color}
                              weight={1}
                              fillOpacity={0.25}
                            />
                            {/* Inner Dot */}
                            <CircleMarker 
                              center={loc.coords}
                              radius={7}
                              fillColor={color}
                              color="white"
                              weight={2}
                              fillOpacity={1}
                            >
                              <Tooltip direction="right" offset={[12, 0]} opacity={1} permanent={true} className="custom-map-label">
                                <span className="text-[11px] font-black text-gray-700 bg-white/90 px-1.5 py-0.5 rounded shadow-sm border border-gray-100">{loc.district}</span>
                              </Tooltip>
                              <Popup>
                                <div className="text-gray-800 font-bold p-1">
                                  <p className="text-sm font-black">{loc.district}</p>
                                  <p className="text-xs text-gray-500">{loc.count} Total Cases</p>
                                  <div className={`mt-2 text-[10px] px-2 py-0.5 rounded-full inline-block ${loc.risk === 'High' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>{loc.risk} Risk</div>
                                </div>
                              </Popup>
                            </CircleMarker>
                          </React.Fragment>
                        );
                      })}
                    </MapContainer>
                  ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center bg-gray-50 rounded-[32px]">
                       <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mb-4"></div>
                       <p className="text-gray-400 font-bold">Loading hotspot data...</p>
                    </div>
                  )}
                  
                  {/* Floating Legend (Centered at bottom) */}
                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[1000] bg-white/95 backdrop-blur-md px-6 py-3 rounded-2xl shadow-xl border border-gray-100 flex gap-8 text-[11px] font-black uppercase tracking-widest text-gray-600">
                    <div className="flex items-center gap-2"><div className="w-3.5 h-3.5 rounded-full bg-red-500 shadow-sm shadow-red-200"></div> High Risk</div>
                    <div className="flex items-center gap-2"><div className="w-3.5 h-3.5 rounded-full bg-orange-500 shadow-sm shadow-orange-200"></div> Medium Risk</div>
                    <div className="flex items-center gap-2"><div className="w-3.5 h-3.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-200"></div> Low Risk</div>
                  </div>
                </div>
                
                {/* Risk Detail Bar */}
                <div className="grid grid-cols-4 divide-x divide-gray-100 text-center bg-gray-50/50">
                    <div className="p-6">
                        <p className="text-red-500 text-[10px] font-black uppercase tracking-widest mb-1">Critical</p>
                        <p className="text-2xl font-black text-gray-800">{analytics.riskLevels?.filter(r => r.risk === 'High').length || 0}</p>
                    </div>
                    <div className="p-6">
                        <p className="text-amber-500 text-[10px] font-black uppercase tracking-widest mb-1">Medium</p>
                        <p className="text-2xl font-black text-gray-800">{analytics.riskLevels?.filter(r => r.risk === 'Medium').length || 0}</p>
                    </div>
                    <div className="p-6">
                        <p className="text-emerald-500 text-[10px] font-black uppercase tracking-widest mb-1">Low Risk</p>
                        <p className="text-2xl font-black text-gray-800">{analytics.riskLevels?.filter(r => r.risk === 'Low').length || 0}</p>
                    </div>
                    <div className="p-6">
                        <p className="text-primary text-[10px] font-black uppercase tracking-widest mb-1">Total Cases</p>
                        <p className="text-2xl font-black text-gray-800">{analytics.records?.length || 0}</p>
                    </div>
                </div>
              </div>
            </div>
          )}

          {/* ────────────── ANALYTICS TAB ────────────── */}
          {activeTab === 'analytics' && (
            <div className="space-y-8">
              {/* Risk Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[
                  { label: 'High Risk Districts', value: analytics.riskLevels?.filter(r => r.risk === 'High').length || 0, color: 'bg-red-500', textColor: 'text-red-600', bg: 'bg-red-50', icon: <AlertTriangle size={22} /> },
                  { label: 'Medium Risk',          value: analytics.riskLevels?.filter(r => r.risk === 'Medium').length || 0, color: 'bg-amber-500', textColor: 'text-amber-600', bg: 'bg-amber-50', icon: <TrendingUp size={22} /> },
                  { label: 'Low Risk',             value: analytics.riskLevels?.filter(r => r.risk === 'Low').length || 0, color: 'bg-green-500', textColor: 'text-green-600', bg: 'bg-green-50', icon: <CheckCircle size={22} /> },
                ].map(r => (
                  <div key={r.label} className={`${r.bg} rounded-[24px] p-6 border border-opacity-20`}>
                    <div className={`${r.textColor} flex items-center gap-2 font-bold mb-3`}>{r.icon}{r.label}</div>
                    <p className={`text-4xl font-black ${r.textColor}`}>{r.value}</p>
                    <p className="text-xs text-gray-500 mt-1">districts</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Cases by District Bar Chart */}
                <div className="bg-white rounded-[28px] border border-gray-100 shadow-sm p-8">
                  <h3 className="font-black text-gray-800 mb-6 flex items-center gap-2">
                    <BarChart2 size={20} className="text-primary" /> Cases by District
                  </h3>
                  {Object.keys(analytics.byDistrict || {}).length === 0 ? (
                    <p className="text-gray-400 italic text-center py-10">No disease data yet.</p>
                  ) : (
                    <div className="space-y-4">
                      {Object.entries(analytics.byDistrict || {})
                        .sort((a, b) => b[1] - a[1])
                        .map(([district, count]) => {
                          const max = Math.max(...Object.values(analytics.byDistrict));
                          const pct = Math.round((count / max) * 100);
                          const risk = count > 10 ? 'bg-red-500' : count > 5 ? 'bg-amber-500' : 'bg-green-500';
                          return (
                            <div key={district}>
                              <div className="flex justify-between text-sm font-bold text-gray-700 mb-1.5">
                                <span>{district}</span>
                                <span className="text-gray-400">{count} cases</span>
                              </div>
                              <div className="h-3 bg-gray-100 rounded-full overflow-hidden mb-2">
                                <div className={`h-full ${risk} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
                              </div>
                              {/* Area Breakdown */}
                              {analytics.byDistrictWithAreas?.[district] && (
                                <div className="flex flex-wrap gap-2 mb-4 pl-2 border-l-2 border-gray-100">
                                  {Object.entries(analytics.byDistrictWithAreas[district]).map(([area, areaCount]) => (
                                    <span key={area} className="text-[10px] bg-white border border-gray-100 text-gray-500 px-2 py-0.5 rounded-lg flex items-center gap-1 shadow-sm">
                                      <MapPin size={8}/> {area}: <span className="font-bold text-gray-700">{areaCount}</span>
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>

                {/* Disease Type Breakdown */}
                <div className="bg-white rounded-[28px] border border-gray-100 shadow-sm p-8">
                  <h3 className="font-black text-gray-800 mb-6 flex items-center gap-2">
                    <Activity size={20} className="text-teal-500" /> Disease Type Breakdown
                  </h3>
                  {Object.keys(analytics.byDisease || {}).length === 0 ? (
                    <p className="text-gray-400 italic text-center py-10">No disease data yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {Object.entries(analytics.byDisease || {})
                        .sort((a, b) => b[1] - a[1])
                        .map(([disease, count], i) => {
                          const colors = ['bg-primary', 'bg-teal-500', 'bg-blue-500', 'bg-purple-500', 'bg-orange-500', 'bg-red-500'];
                          return (
                            <div key={disease} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                              <div className="flex items-center gap-3">
                                <div className={`w-3 h-3 ${colors[i % colors.length]} rounded-full`} />
                                <span className="font-bold text-gray-700 text-sm">{disease}</span>
                              </div>
                              <span className="bg-white px-3 py-1 rounded-xl font-black text-sm text-gray-700 shadow-sm border border-gray-100">{count}</span>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
              </div>

              {/* Risk Level Table */}
              {analytics.riskLevels?.length > 0 && (
                <div className="bg-white rounded-[28px] border border-gray-100 shadow-sm overflow-hidden">
                  <div className="px-8 py-5 border-b border-gray-100">
                    <h3 className="font-black text-gray-800 flex items-center gap-2">
                      <AlertTriangle size={18} className="text-amber-500" /> District Risk Assessment
                    </h3>
                  </div>
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        {['District', 'Total Cases', 'Risk Level'].map(h => (
                          <th key={h} className="text-left px-8 py-4 font-black text-gray-400 text-xs uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {analytics.riskLevels.sort((a, b) => b.count - a.count).map(r => (
                        <tr key={r.district} className="hover:bg-gray-50 transition-colors">
                          <td className="px-8 py-4 font-bold text-gray-800">{r.district}</td>
                          <td className="px-8 py-4 text-gray-600">{r.count}</td>
                          <td className="px-8 py-4">
                            <span className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider ${
                              r.risk === 'High' ? 'bg-red-100 text-red-700' :
                              r.risk === 'Medium' ? 'bg-amber-100 text-amber-700' :
                              'bg-green-100 text-green-700'
                            }`}>{r.risk}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

/* ─────────────────────────────────────────────
   SUB-COMPONENTS
───────────────────────────────────────────── */
const SidebarItem = ({ icon, label, active, onClick }) => (
  <button onClick={onClick}
    className={`w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl transition-all duration-200 font-bold text-sm ${
      active ? 'bg-primary text-white shadow-lg shadow-primary/20 scale-[1.02]' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-700'
    }`}>
    {icon}
    <span>{label}</span>
    {active && <div className="ml-auto w-2 h-2 bg-white rounded-full" />}
  </button>
);

const StatCard = ({ title, value, icon: Icon, color, onClick }) => (
  <div onClick={onClick}
    className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex justify-between items-start group hover:shadow-lg transition-all duration-300 cursor-pointer">
    <div>
      <p className="text-gray-400 text-sm font-medium mb-1">{title}</p>
      <h3 className="text-3xl font-black text-gray-800">{value}</h3>
    </div>
    <div className={`p-4 rounded-2xl ${color} text-white shadow-lg transform group-hover:scale-110 transition-transform duration-300`}>
      <Icon size={22} />
    </div>
  </div>
);

const EmptyState = ({ icon, text }) => (
  <div className="text-center py-20 bg-white rounded-[32px] border-2 border-dashed border-gray-200">
    <div className="text-gray-200 flex justify-center mb-4">{icon}</div>
    <p className="text-gray-400 font-bold text-lg">{text}</p>
  </div>
);

const HotspotStatCard = ({ label, value, icon, color }) => (
    <div className="bg-white p-6 rounded-[24px] border border-gray-100 shadow-sm flex items-center justify-between group hover:border-primary/20 transition-all">
        <div>
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">{label}</p>
            <p className={`text-2xl font-black ${color}`}>{value}</p>
        </div>
        <div className="p-3 bg-gray-50 rounded-2xl group-hover:scale-110 transition-transform">
            <div className={color}>{icon}</div>
        </div>
    </div>
);

export default AdminDashboard;
