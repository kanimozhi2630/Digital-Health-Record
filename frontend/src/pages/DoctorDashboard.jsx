import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Search, QrCode, FileText, User, PlusCircle, LayoutDashboard, 
  Users, Building2, Tent, Flame, LogOut, Activity, AlertCircle, 
  TrendingUp, TrendingDown, Bell, Plus, ArrowRight, Clock, Calendar, ClipboardList
} from 'lucide-react';
import QRScannerComponent from '../components/QRScanner';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const DoctorDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [patients, setPatients] = useState([]);
  const [camps, setCamps] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showScanner, setShowScanner] = useState(false);
  const [newRecord, setNewRecord] = useState({ symptoms: '', diagnosis: '', medicine: '', notes: '', diseaseType: 'General' });
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState({ activeCases: 0, population: 0, areas: 0, alerts: 0 });
  const [patientHistory, setPatientHistory] = useState([]);
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [globalSearchLoading, setGlobalSearchLoading] = useState(false);
  const [globalSearchResults, setGlobalSearchResults] = useState([]);

  useEffect(() => {
    fetchDoctorProfile();
  }, []);

  useEffect(() => {
    if (activeTab === 'migrants') fetchVisitedMigrants();
    if (activeTab === 'dashboard') fetchStats();
    if (activeTab === 'camps') fetchMyCamps();
    if (activeTab === 'appointments') fetchAppointments();
  }, [activeTab]);

  const fetchAppointments = async () => {
    try {
      const { data } = await axios.get('/api/doctors/appointments');
      setAppointments(data);
    } catch (err) {
      console.error('Error fetching appointments:', err);
    }
  };

  const fetchStats = async () => {
    try {
      setStats({
        activeCases: patients.length,
        population: patients.length, 
        areas: camps.length,
        alerts: appointments.filter(a => a.status === 'Pending').length
      });
    } catch (err) {
      console.error(err);
    }
  };

  const fetchVisitedMigrants = async () => {
    try {
      const { data } = await axios.get('/api/doctors/visited-migrants');
      setPatients(data);
    } catch (err) {
      console.error('Error fetching visited migrants:', err);
    }
  };

  const handleGlobalSearch = async () => {
    if (!searchQuery.trim()) return;
    setGlobalSearchLoading(true);
    setGlobalSearchResults([]);
    try {
      // Use the new universal search endpoint (supports partial name and ID)
      const { data } = await axios.get(`/api/workers/search/global?query=${searchQuery.trim()}`);
      if (data.length === 1) {
        handleSelectPatient(data[0]);
      } else if (data.length > 1) {
        setGlobalSearchResults(data);
      } else {
        alert('No workers found in the global registry matching that query.');
      }
    } catch (err) {
      alert('Search failed. Please try again.');
    } finally {
      setGlobalSearchLoading(false);
    }
  };

  const fetchDoctorProfile = async () => {
    try {
      const { data } = await axios.get('/api/doctors/profile');
      setDoctorProfile(data);
    } catch (err) {
      console.error('Error fetching doctor profile:', err);
    }
  };

  const fetchMyCamps = async () => {
    try {
      const { data } = await axios.get('/api/doctors/my-camps');
      setCamps(data);
    } catch (err) {
      console.error('Error fetching my camps:', err);
    }
  };

  const fetchPatientHistory = async (workerId) => {
    try {
      const { data } = await axios.get(`/api/doctors/patient-history/${workerId}`);
      setPatientHistory(data);
    } catch (err) {
      console.error('Error fetching patient history:', err);
    }
  };

  const handleSelectPatient = (patient) => {
    setSelectedPatient(patient);
    setPatientHistory([]);
    fetchPatientHistory(patient.workerId);
  };

  const handleScanSuccess = async (workerId) => {
    setShowScanner(false);
    try {
      const { data } = await axios.get(`/api/workers/${workerId}`);
      handleSelectPatient(data);
      setActiveTab('migrants');
    } catch (err) {
      alert('Patient not found or unauthorized access.');
    }
  };

  const handleAddRecord = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/doctors/add-record', {
        workerId: selectedPatient.workerId,
        ...newRecord
      });
      alert('Health record added successfully!');
      setNewRecord({ symptoms: '', diagnosis: '', medicine: '', notes: '', diseaseType: 'General' });
      // Delay refresh slightly to ensure DB consistency in distributed/dev environments
      setTimeout(() => {
        fetchPatientHistory(selectedPatient.workerId);
        fetchVisitedMigrants();
      }, 500);
    } catch (err) {
      alert('Failed to add record.');
    }
  };

  const handleUpdateAppointment = async (id, status) => {
    try {
      await axios.put(`/api/doctors/appointments/${id}`, { status });
      fetchAppointments();
      fetchStats();
    } catch (err) {
      alert('Failed to update appointment.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Modern Stat Card Component
  const StatCard = ({ title, value, trend, icon: Icon, color }) => (
    <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex justify-between items-start group hover:shadow-md transition-all duration-300">
      <div>
        <p className="text-gray-500 text-sm font-medium mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-gray-800">{value}</h3>
        {trend && (
          <div className="mt-2 flex items-center gap-1 text-xs font-bold text-gray-400">
            {trend}
          </div>
        )}
      </div>
      <div className={`p-4 rounded-2xl ${color} text-white shadow-lg transform group-hover:scale-110 transition-transform duration-300`}>
        <Icon size={24} />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-gray-100 flex flex-col sticky top-0 h-screen z-20">
        <div className="p-8 flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
            <Activity className="text-primary" size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800 leading-tight">LifeTrax</h1>
            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Medical Management</p>
          </div>
        </div>

        <nav className="flex-grow px-4 space-y-2 mt-4">
          <SidebarItem 
            icon={<LayoutDashboard size={20} />} 
            label="Dashboard" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <SidebarItem 
            icon={<Users size={20} />} 
            label="Migrants" 
            active={activeTab === 'migrants'} 
            onClick={() => setActiveTab('migrants')} 
          />
          <SidebarItem 
            icon={<Tent size={20} />} 
            label="Medical Camps" 
            active={activeTab === 'camps'} 
            onClick={() => setActiveTab('camps')} 
          />
          <SidebarItem 
            icon={<Calendar size={20} />} 
            label="Appointments" 
            active={activeTab === 'appointments'} 
            onClick={() => setActiveTab('appointments')} 
          />
        </nav>

        <div className="p-4 mt-auto space-y-4">
           <Link to="/doctor-profile-edit" className="bg-gray-50 p-4 rounded-2xl flex items-center gap-3 border border-gray-100 group hover:border-primary transition-all">
              <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center font-bold overflow-hidden border border-primary/20">
                {doctorProfile?.profileImage ? (
                  <img src={doctorProfile.profileImage} alt="Dr Profile" className="w-full h-full object-cover" />
                ) : (
                  'Dr'
                )}
              </div>
              <div className="overflow-hidden">
               <p className="text-sm font-bold text-gray-800 truncate group-hover:text-primary transition-colors">Dr. Profile</p>
               <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Update Details</p>
             </div>
          </Link>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-xl transition font-bold text-sm"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow flex flex-col">
        {/* Top Header */}
        <header className="bg-white/80 backdrop-blur-md sticky top-0 z-10 px-8 py-4 border-b border-gray-100 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 capitalize">{activeTab}</h2>
            <p className="text-sm text-gray-500">Overview of migrant health management system</p>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 text-gray-400 hover:text-primary transition"><Bell size={22} /></button>
            <div className="w-px h-6 bg-gray-200"></div>
            <button onClick={() => setShowScanner(true)} className="bg-secondary text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-secondary/20 hover:scale-[1.02] transition flex items-center gap-2 mr-2">
              <Plus size={18} /> Update Health Status
            </button>
            <Link to="/doctor-profile-edit" className="bg-primary text-white pl-1.5 pr-5 py-1.5 rounded-xl font-bold text-sm shadow-lg shadow-primary/20 hover:scale-[1.02] transition flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg overflow-hidden border border-white/20 bg-white/10 flex items-center justify-center">
                {doctorProfile?.profileImage ? (
                  <img src={doctorProfile.profileImage} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <User size={18} />
                )}
              </div>
              Edit Profile
            </Link>
          </div>
        </header>

        <div className="p-8 space-y-8">
          {activeTab === 'dashboard' && (
            <>
              {/* Dynamic Banner */}
              <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-blue-600 rounded-[32px] p-10 text-white relative overflow-hidden shadow-2xl">
                <div className="relative z-10 flex justify-between items-center">
                  <div className="max-w-xl">
                    <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6 backdrop-blur-md">
                        <PlusCircle size={32} />
                    </div>
                    <h2 className="text-4xl font-bold mb-4">Health Status Update</h2>
                    <p className="text-white/80 text-lg mb-8 leading-relaxed">
                      Update patient health records with comprehensive medical data. Statistics will update as patients arrive.
                    </p>
                    <div className="flex flex-wrap gap-6 text-sm font-bold border-t border-white/20 pt-6">
                        <span className="flex items-center gap-2 opacity-80 hover:opacity-100 cursor-pointer transition">Vitals Tracking</span>
                        <span className="flex items-center gap-2 opacity-80 hover:opacity-100 cursor-pointer transition">Vaccination Records</span>
                        <span className="flex items-center gap-2 opacity-80 hover:opacity-100 cursor-pointer transition">Treatment History</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowScanner(true)}
                    className="bg-white text-primary px-8 py-4 rounded-2xl font-bold text-lg shadow-xl hover:scale-105 transition active:scale-95 flex items-center gap-2"
                  >
                    <Plus size={24} /> Update Health Status
                  </button>
                </div>
                {/* Decorative Elements */}
                <div className="absolute top-[-50px] right-[-50px] w-64 h-64 bg-white/10 rounded-full blur-[100px]"></div>
                <Activity className="absolute bottom-[-40px] right-20 text-white opacity-5" size={300} />
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Active Cases" value={stats.activeCases} icon={AlertCircle} color="bg-red-500" />
                <StatCard title="Affected Population" value={stats.population} icon={Users} color="bg-orange-500" />
                <StatCard title="Active Areas" value={stats.areas} icon={Activity} color="bg-amber-500" />
                <StatCard title="Pending Appointments" value={stats.alerts} icon={Bell} color="bg-rose-600" />
              </div>
            </>
          )}

          {activeTab === 'migrants' && (
             <div className="space-y-6">
                <div className="relative max-w-2xl mx-auto">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input 
                        type="text" 
                        placeholder="Search your patients Name or Worker ID..."
                        className="w-full pl-16 pr-6 py-5 bg-white rounded-3xl shadow-sm border border-gray-100 focus:ring-2 focus:ring-primary outline-none transition text-lg"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                {selectedPatient ? (
                    <div className="bg-white rounded-[40px] shadow-xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="bg-primary p-10 text-white flex justify-between items-center relative overflow-hidden">
                            <div className="relative z-10">
                                <h3 className="text-4xl font-bold mb-2">{selectedPatient.name}</h3>
                                <p className="opacity-80 font-mono tracking-widest text-lg">PATIENT ID: {selectedPatient.workerId}</p>
                            </div>
                            <button onClick={() => setSelectedPatient(null)} className="relative z-10 w-12 h-12 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition text-2xl font-light">✕</button>
                            <Activity className="absolute right-20 top-0 opacity-10" size={200} />
                        </div>
                        <div className="p-12 space-y-12">
                            {/* Top Info Grid */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                                <div className="space-y-8 bg-gray-50/50 p-8 rounded-[40px] border border-gray-100">
                                    <h4 className="text-2xl font-black flex items-center gap-3 text-gray-800 uppercase tracking-tight">
                                        <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary"><User size={22} /></div>
                                        Patient Details
                                    </h4>
                                    <div className="grid grid-cols-2 gap-6">
                                        <PatientInfoItem label="Blood Group" value={selectedPatient.bloodGroup} />
                                        <PatientInfoItem label="Emergency" value={selectedPatient.emergencyContact} />
                                        <PatientInfoItem label="District" value={selectedPatient.district} />
                                        <PatientInfoItem label="Area" value={selectedPatient.area} />
                                        <div className="col-span-2">
                                            <PatientInfoItem label="Employer" value={selectedPatient.employerDetails} />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-8 bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm">
                                    <h4 className="text-2xl font-black flex items-center gap-3 text-gray-800 uppercase tracking-tight">
                                        <div className="w-10 h-10 bg-secondary/10 rounded-xl flex items-center justify-center text-secondary"><PlusCircle size={22} /></div>
                                        New Record
                                    </h4>
                                    <form onSubmit={handleAddRecord} className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <input placeholder="Symptoms" className="modern-input" value={newRecord.symptoms} onChange={(e) => setNewRecord({...newRecord, symptoms: e.target.value})} required />
                                            <input placeholder="Type (Fever...)" className="modern-input" value={newRecord.diseaseType} onChange={(e) => setNewRecord({...newRecord, diseaseType: e.target.value})} />
                                        </div>
                                        <input placeholder="Diagnosis" className="modern-input" value={newRecord.diagnosis} onChange={(e) => setNewRecord({...newRecord, diagnosis: e.target.value})} required />
                                        <input placeholder="Prescribed Medicine" className="modern-input" value={newRecord.medicine} onChange={(e) => setNewRecord({...newRecord, medicine: e.target.value})} required />
                                        <textarea placeholder="Observations" className="modern-input min-h-[80px]" value={newRecord.notes} onChange={(e) => setNewRecord({...newRecord, notes: e.target.value})} />
                                        <button className="w-full bg-primary hover:bg-primary-dark text-white font-black py-5 rounded-2xl shadow-xl transition-all transform hover:scale-[1.01] active:scale-[0.99] text-lg uppercase tracking-widest">
                                            Submit Health Update
                                        </button>
                                    </form>
                                </div>
                            </div>

                            {/* History Section */}
                            <div className="pt-12 border-t border-gray-100">
                                <div className="flex justify-between items-center mb-8">
                                    <h4 className="text-2xl font-black flex items-center gap-3 text-gray-800 uppercase tracking-tight">
                                        <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600"><ClipboardList size={22} /></div>
                                        Visit History
                                    </h4>
                                    <span className="bg-blue-50 text-blue-600 px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest">
                                        {patientHistory.length} Sessions Found
                                    </span>
                                </div>

                                {patientHistory.length > 0 ? (
                                    <div className="grid grid-cols-1 gap-6 max-h-[400px] overflow-y-auto pr-2">
                                        {patientHistory.map(record => (
                                            <div key={record._id} className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 relative group overflow-hidden">
                                                <div className="flex justify-between items-start mb-6">
                                                    <div>
                                                        <span className="text-[10px] font-black text-primary bg-primary/5 px-3 py-1 rounded-full uppercase tracking-widest mb-2 inline-block">
                                                            {new Date(record.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                                                        </span>
                                                        <h5 className="text-xl font-black text-gray-800">{record.diagnosis}</h5>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-xs font-black text-gray-400 uppercase tracking-widest">{record.doctor?.name}</p>
                                                        <p className="text-[10px] text-primary font-bold">{record.doctor?.hospitalName}</p>
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-2 gap-8">
                                                    <div>
                                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Symptoms</p>
                                                        <p className="text-gray-600 text-sm italic">"{record.symptoms}"</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Prescription</p>
                                                        <p className="text-primary font-black text-sm">{record.medicine}</p>
                                                    </div>
                                                </div>
                                                <Activity className="absolute right-[-20px] bottom-[-20px] opacity-[0.03] text-primary rotate-12" size={120} />
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="py-20 text-center bg-gray-50 rounded-[40px] border-2 border-dashed border-gray-200">
                                        <ClipboardList className="mx-auto text-gray-200 mb-4" size={60} />
                                        <p className="text-gray-400 font-bold italic">No previous visit records found.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                        <div className="space-y-6">
                            {(patients.filter(p => 
                                p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                p.workerId.toLowerCase().includes(searchQuery.toLowerCase())
                            )).length > 0 ? (
                               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                 {/* List of visited migrants */}
                                 {patients.filter(p => 
                                    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                    p.workerId.toLowerCase().includes(searchQuery.toLowerCase())
                                 ).map(patient => (
                                   <div key={patient._id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-all cursor-pointer" onClick={() => handleSelectPatient(patient)}>
                                     <h4 className="text-xl font-bold text-gray-800">{patient.name}</h4>
                                     <p className="text-sm text-gray-400">ID: {patient.workerId}</p>
                                     <div className="mt-4 flex justify-between items-center text-primary font-bold">
                                        <span>View Records</span>
                                        <ArrowRight size={18} />
                                     </div>
                                   </div>
                                 ))}
                               </div>
                            ) : searchQuery.length >= 2 ? (
                               <div className="text-center py-20 bg-white rounded-[40px] border-2 border-dashed border-primary/20 shadow-inner">
                                   <Search className="mx-auto text-primary/20 mb-6" size={80} />
                                   
                                   {globalSearchResults.length > 0 ? (
                                       <div className="max-w-4xl mx-auto px-8">
                                           <h3 className="text-2xl font-bold text-gray-800 mb-6">Found {globalSearchResults.length} Matching Workers</h3>
                                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                                               {globalSearchResults.map(worker => (
                                                   <div key={worker._id} className="p-6 bg-gray-50 rounded-2xl border border-gray-100 hover:border-primary transition cursor-pointer group" onClick={() => handleSelectPatient(worker)}>
                                                       <div className="flex justify-between items-center">
                                                           <div>
                                                               <p className="font-bold text-gray-800 text-lg">{worker.name}</p>
                                                               <p className="text-xs text-gray-400 font-mono tracking-tighter">ID: {worker.workerId}</p>
                                                           </div>
                                                           <ArrowRight className="text-primary group-hover:translate-x-1 transition" size={20} />
                                                       </div>
                                                   </div>
                                               ))}
                                           </div>
                                       </div>
                                   ) : (
                                       <>
                                           <h3 className="text-2xl font-bold text-gray-800 mb-2">Patient not found in your visits.</h3>
                                           <p className="text-gray-500 mb-8 max-w-md mx-auto">
                                               Search the <b>Global Registry</b> for workers matching: <br/>
                                               <span className="font-mono text-primary font-bold">"{searchQuery}"</span>
                                           </p>
                                           <button 
                                              onClick={handleGlobalSearch}
                                              disabled={globalSearchLoading}
                                              className="bg-primary text-white px-10 py-4 rounded-2xl font-black text-lg shadow-xl shadow-primary/20 hover:scale-105 transition flex items-center gap-3 mx-auto disabled:opacity-50"
                                           >
                                              {globalSearchLoading ? (
                                                  <Activity className="animate-spin" size={24} />
                                              ) : <Search size={24} />}
                                              {globalSearchLoading ? 'Searching Registry...' : 'Search Everywhere'}
                                           </button>
                                       </>
                                   )}
                               </div>
                            ) : (
                               <div className="text-center py-20 bg-white rounded-[40px] border-2 border-dashed border-gray-200">
                                   <Users className="mx-auto text-gray-200 mb-6" size={80} />
                                   <h3 className="text-2xl font-bold text-gray-400">No matching patients. Search or scan QR code to start.</h3>
                               </div>
                            )}
                        </div>
                )}
             </div>
          )}

          {activeTab === 'camps' && (
             <div className="space-y-6">
                 <h3 className="text-2xl font-bold text-gray-800 mb-6">Your Allocated Medical Camps</h3>
                 {camps.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {camps.map(camp => (
                            <div key={camp._id} className="bg-white p-8 rounded-[32px] shadow-sm border border-l-8 border-l-primary border-gray-100">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="bg-primary/10 p-4 rounded-2xl text-primary">
                                        <Tent size={32} />
                                    </div>
                                    <span className="px-4 py-1.5 bg-green-100 text-green-700 rounded-full text-xs font-black uppercase tracking-widest">{camp.status}</span>
                                </div>
                                <h4 className="text-2xl font-bold text-gray-800">{camp.district}</h4>
                                <p className="text-gray-500 font-medium mb-6 uppercase tracking-wider text-sm">{camp.area}</p>
                                <div className="flex items-center gap-2 text-primary font-bold bg-primary/5 p-3 rounded-xl w-fit">
                                    <Activity size={18} />
                                    Date: {new Date(camp.date).toLocaleDateString()}
                                </div>
                            </div>
                        ))}
                    </div>
                 ) : (
                    <div className="text-center py-20 bg-white rounded-[40px] border-2 border-dashed border-gray-200">
                        <Tent className="mx-auto text-gray-200 mb-6" size={80} />
                        <h3 className="text-2xl font-bold text-gray-400">No medical camps allocated to you yet. You will be notified when the admin assigns a camp.</h3>
                    </div>
                 )}
             </div>
          )}

          {activeTab === 'appointments' && (
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                <Calendar className="text-primary" /> Upcoming Appointments
              </h3>
              {appointments.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {appointments.map(appt => (
                    <div key={appt._id} className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start mb-6">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center font-bold text-xl">
                              {appt.worker?.name?.slice(0, 1) || 'P'}
                            </div>
                            <div>
                              <h4 className="text-xl font-bold text-gray-800">{appt.worker?.name}</h4>
                              <p className="text-xs text-gray-400 font-mono tracking-wider">{appt.worker?.workerId}</p>
                            </div>
                          </div>
                          <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest ${
                            appt.status === 'Pending' ? 'bg-amber-100 text-amber-700' :
                            appt.status === 'Confirmed' ? 'bg-green-100 text-green-700' :
                            'bg-gray-100 text-gray-500'
                          }`}>
                            {appt.status}
                          </span>
                        </div>
                        <div className="space-y-3 mb-8">
                          <div className="flex items-center gap-3 text-gray-600">
                            <Clock size={18} className="text-primary" />
                            <span className="font-medium">{new Date(appt.date).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-3 text-gray-600">
                            <AlertCircle size={18} className="text-primary" />
                            <span className="italic">"{appt.symptoms || 'General Checkup'}"</span>
                          </div>
                        </div>
                      </div>
                      
                      {appt.status === 'Pending' && (
                        <div className="flex gap-3">
                          <button 
                            onClick={() => handleUpdateAppointment(appt._id, 'Confirmed')}
                            className="flex-grow bg-primary text-white font-bold py-3 rounded-xl hover:bg-primary-dark transition active:scale-95"
                          >
                            Accept
                          </button>
                          <button 
                            onClick={() => handleUpdateAppointment(appt._id, 'Cancelled')}
                            className="flex-grow bg-gray-50 text-gray-500 font-bold py-3 rounded-xl hover:bg-gray-100 transition active:scale-95"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                      
                      {appt.status === 'Confirmed' && (
                        <button 
                          onClick={() => {
                            setSelectedPatient(appt.worker);
                            setActiveTab('migrants');
                          }}
                          className="w-full bg-secondary text-white font-bold py-3 rounded-xl hover:bg-secondary-dark transition active:scale-95 flex items-center justify-center gap-2"
                        >
                          <PlusCircle size={18} /> Update Medical Record
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-24 bg-white rounded-[40px] border-2 border-dashed border-gray-100">
                  <Calendar className="mx-auto text-gray-200 mb-6" size={80} />
                  <h3 className="text-2xl font-bold text-gray-400 italic">No appointments booked yet.</h3>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* QR Scanner Overlay */}
      {showScanner && (
        <div className="fixed inset-0 bg-gray-900/90 backdrop-blur-sm z-[100] flex items-center justify-center p-4 overflow-hidden">
          <div className="bg-white rounded-[40px] p-10 w-full max-w-2xl shadow-2xl animate-in fade-in zoom-in duration-300 relative">
            <button onClick={() => setShowScanner(false)} className="absolute top-8 right-8 w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-200 hover:text-gray-600 transition">✕</button>
            <div className="text-center mb-10">
                <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-6">
                    <QrCode className="text-primary" size={40} />
                </div>
                <h3 className="text-3xl font-bold text-gray-800">Scan Patient QR</h3>
                <p className="text-gray-500 mt-2">Position the QR code within the frame to automatically load data</p>
            </div>
            <div className="rounded-[30px] overflow-hidden border-8 border-gray-50 shadow-inner">
                <QRScannerComponent onScanSuccess={handleScanSuccess} />
            </div>
          </div>
        </div>
      )}

      <style>{`
        .modern-input {
          width: 100%;
          padding: 16px 20px;
          border-radius: 20px;
          border: 2px solid #f1f5f9;
          outline: none;
          transition: all 0.2s;
          font-weight: 500;
          background: #f8fafc;
        }
        .modern-input:focus {
          border-color: #009688;
          background: white;
          box-shadow: 0 0 0 4px rgba(0, 150, 136, 0.1);
        }
      `}</style>
    </div>
  );
};

// Sub-components
const SidebarItem = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-200 font-bold text-sm ${
      active 
      ? 'bg-primary text-white shadow-lg shadow-primary/20 scale-[1.02]' 
      : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'
    }`}
  >
    {icon}
    <span>{label}</span>
    {active && <div className="ml-auto w-2 h-2 bg-white rounded-full"></div>}
  </button>
);

const PatientInfoItem = ({ label, value }) => (
  <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100">
    <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-2">{label}</p>
    <p className="text-gray-800 font-bold text-lg">{value || 'Not Provided'}</p>
  </div>
);

export default DoctorDashboard;
