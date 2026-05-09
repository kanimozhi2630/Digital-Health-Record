import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Heart, ShieldCheck, MapPinned, Calendar, ArrowRight,
  UserCircle, ExternalLink, CheckCircle, LayoutDashboard,
  Tent, Activity, LogOut, Bell, QrCode, X, Download,
  ClipboardList, Stethoscope, Droplets, MapPin, AlertCircle
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

const WorkerDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [camps, setCamps] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookedDoctor, setBookedDoctor] = useState(null);
  const [showQRCode, setShowQRCode] = useState(false);
  const [workerProfile, setWorkerProfile] = useState(null);
  const [medicalHistory, setMedicalHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    fetchCamps();
    fetchDoctors();
    fetchWorkerProfile();
    fetchMedicalHistory();
  }, []);

  // Auto-refresh history when switching to the history tab
  useEffect(() => {
    if (activeTab === 'history') {
      fetchMedicalHistory();
    }
  }, [activeTab]);

  const fetchMedicalHistory = async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const { data } = await axios.get('/api/workers/history');
      setMedicalHistory(data);
    } catch (err) {
      console.error('Error fetching history:', err);
      setErrorMessage(err.response?.data?.message || 'Failed to fetch medical history. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchWorkerProfile = async () => {
    try {
      const { data } = await axios.get('/api/workers/profile');
      setWorkerProfile(data);
    } catch (err) {
      console.error('Error fetching profile:', err);
    }
  };

  const downloadQRCode = () => {
    const svg = document.querySelector('#health-card-qr');
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      canvas.width = 1000;
      canvas.height = 1000;
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 50, 50, 900, 900);
      
      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = `HealthCard_${workerProfile?.workerId || 'QR'}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };
    
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  const fetchCamps = async () => {
    try {
      const { data } = await axios.get('/api/admin/camps');
      setCamps(data);
    } catch (err) {
      console.error(err);
      setCamps([]);
    }
  };

  const fetchDoctors = async () => {
    try {
      const { data } = await axios.get('/api/doctors');
      setDoctors(data);
    } catch (err) {
      console.error(err);
      setDoctors([]);
    }
  };

  const handleBookDoctor = async (doctor) => {
    try {
      await axios.post('/api/workers/book-appointment', {
        doctorId: doctor._id,
        date: new Date().toISOString(),
        time: 'Pending',
        symptoms: 'General consultation'
      });
      setBookedDoctor(doctor);
      setBookingSuccess(true);
      setTimeout(() => {
        setBookingSuccess(false);
        setBookedDoctor(null);
      }, 5000);
    } catch (err) {
      alert('Failed to book appointment. Please try again.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const schemes = [
    {
      id: 'awaz',
      title: 'AWAZ Health Insurance',
      desc: 'Health insurance and social security for migrant workers in Kerala. Up to ₹15,000 for medical treatment.',
      url: 'https://informatics.nic.in/files/websites/july-2025/athidhi-kerala.php?utm_source=chatgpt.com',
      color: 'from-blue-600 to-primary'
    },
    {
      id: 'athithi',
      title: 'Athithi Portal',
      desc: 'Government of Kerala registration portal for all migrant workers (Guest Workers) for formal identification.',
      url: 'https://informatics.nic.in/files/websites/july-2025/athidhi-kerala.php?utm_source=chatgpt.com',
      color: 'from-orange-500 to-amber-600'
    },
    {
      id: 'welfare',
      title: 'Migrant Welfare Fund',
      desc: 'Access education grants, wedding assistance, and maternity benefits through the Labour Welfare Board.',
      url: 'https://labourwelfarefund.in/site/application_scheme',
      color: 'from-emerald-600 to-teal-700'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans">

      {/* ── LEFT SIDEBAR ── */}
      <aside className="w-72 bg-white border-r border-gray-100 flex flex-col sticky top-0 h-screen z-20">
        {/* Brand */}
        <div className="p-8 flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
            <Activity className="text-primary" size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800 leading-tight">LifeTrax</h1>
            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Medical Management</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-grow px-4 space-y-2 mt-4">
          <SidebarItem
            icon={<LayoutDashboard size={20} />}
            label="Dashboard"
            active={activeTab === 'dashboard'}
            onClick={() => setActiveTab('dashboard')}
          />
          <SidebarItem
            icon={<Tent size={20} />}
            label="Health Camps"
            active={activeTab === 'camps'}
            onClick={() => setActiveTab('camps')}
          />
          <SidebarItem
            icon={<Heart size={20} />}
            label="Nearby Doctors"
            active={activeTab === 'doctors'}
            onClick={() => setActiveTab('doctors')}
          />
          <SidebarItem
            icon={<ShieldCheck size={20} />}
            label="Welfare Schemes"
            active={activeTab === 'schemes'}
            onClick={() => setActiveTab('schemes')}
          />
          <SidebarItem
            icon={<ClipboardList size={20} />}
            label="Medical History"
            active={activeTab === 'history'}
            onClick={() => setActiveTab('history')}
          />
          <SidebarItem
            icon={<QrCode size={20} />}
            label="My Health Card"
            active={activeTab === 'healthcard'}
            onClick={() => setActiveTab('healthcard')}
          />
        </nav>

        {/* Profile + Logout */}
        <div className="p-4 mt-auto space-y-4">
          <Link
            to="/profile-edit"
            className="bg-gray-50 p-4 rounded-2xl flex items-center gap-3 border border-gray-100 group hover:border-primary transition-all"
          >
            <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center font-bold overflow-hidden border border-primary/20">
              {workerProfile?.profileImage ? (
                <img src={workerProfile.profileImage} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                'MW'
              )}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-gray-800 truncate group-hover:text-primary transition-colors">My Profile</p>
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Migrant Worker</p>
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

      {/* ── MAIN CONTENT ── */}
      <main className="flex-grow flex flex-col">

        {/* Top Header */}
        <header className="bg-white/80 backdrop-blur-md sticky top-0 z-10 px-8 py-4 border-b border-gray-100 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 capitalize">
              {activeTab === 'dashboard' ? 'Dashboard' :
               activeTab === 'camps' ? 'Health Camps' :
               activeTab === 'doctors' ? 'Nearby Doctors' :
               activeTab === 'schemes' ? 'Welfare Schemes' : 
               activeTab === 'history' ? 'Medical History' : 'My Health Card'}
            </h2>
            <p className="text-sm text-gray-500">Overview of migrant health management system</p>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 text-gray-400 hover:text-primary transition"><Bell size={22} /></button>
            <div className="w-px h-6 bg-gray-200"></div>
            <Link
              to="/profile-edit"
              className="bg-primary text-white pl-1.5 pr-5 py-1.5 rounded-xl font-bold text-sm shadow-lg shadow-primary/20 hover:scale-[1.02] transition flex items-center gap-3"
            >
              <div className="w-8 h-8 rounded-lg overflow-hidden border border-white/20 bg-white/10 flex items-center justify-center">
                {workerProfile?.profileImage ? (
                  <img src={workerProfile.profileImage} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <UserCircle size={18} />
                )}
              </div>
              Edit Profile
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-8 space-y-8">

          {/* Booking success toast */}
          {bookingSuccess && (
            <div className="bg-green-100 border-2 border-green-500 p-6 rounded-3xl flex items-center gap-4 animate-in slide-in-from-top duration-500 shadow-lg">
              <CheckCircle className="text-green-600" size={40} />
              <div>
                <h3 className="font-bold text-green-800 text-lg">Booking Successful!</h3>
                <p className="text-green-700">You have booked an appointment with <span className="font-bold">{bookedDoctor?.name}</span>. Please visit the clinic on schedule.</p>
              </div>
            </div>
          )}

          {/* ── DASHBOARD TAB ── */}
          {activeTab === 'dashboard' && (
            <>
              {/* Banner */}
              <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-blue-600 rounded-[32px] p-10 text-white relative overflow-hidden shadow-2xl">
                <div className="relative z-10 flex justify-between items-center">
                  <div className="max-w-xl">
                    <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6 backdrop-blur-md">
                      <ShieldCheck size={32} />
                    </div>
                    <h2 className="text-4xl font-bold mb-4">Your Health Dashboard</h2>
                    <p className="text-white/80 text-lg mb-8 leading-relaxed">
                      Stay informed about health camps, nearby doctors, and welfare schemes available for you.
                    </p>
                    <div className="flex flex-wrap gap-6 text-sm font-bold border-t border-white/20 pt-6">
                      <span className="opacity-80 hover:opacity-100 cursor-pointer transition">Health Camps</span>
                      <span className="opacity-80 hover:opacity-100 cursor-pointer transition">QR Health Card</span>
                      <span className="opacity-80 hover:opacity-100 cursor-pointer transition">Welfare Schemes</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('healthcard')}
                    className="bg-white text-primary px-8 py-4 rounded-2xl font-bold text-lg shadow-xl hover:scale-105 transition active:scale-95 flex items-center gap-2"
                  >
                    <QrCode size={24} /> View Health Card
                  </button>
                </div>
                <div className="absolute top-[-50px] right-[-50px] w-64 h-64 bg-white/10 rounded-full blur-[100px]"></div>
                <Activity className="absolute bottom-[-40px] right-20 text-white opacity-5" size={300} />
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Health Camps Nearby" value={camps.length} icon={Tent} color="bg-emerald-500" />
                <StatCard title="Nearby Doctors" value={doctors.length} icon={Heart} color="bg-blue-500" />
                <StatCard title="Welfare Schemes" value={schemes.length} icon={ShieldCheck} color="bg-orange-500" />
                <StatCard title="AWAZ Status" value="Active" icon={Activity} color="bg-teal-500" />
              </div>

              {/* Quick Camps Preview */}
              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <MapPinned className="text-primary" size={22} /> Health Camps Near You
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {camps.slice(0, 2).map(camp => (
                    <CampCard key={camp._id} camp={camp} />
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ── CAMPS TAB ── */}
          {activeTab === 'camps' && (
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2">
                <MapPinned className="text-primary" /> Health Camps Near You
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {camps.map(camp => (
                  <CampCard key={camp._id} camp={camp} />
                ))}
              </div>
            </div>
          )}

          {/* ── DOCTORS TAB ── */}
          {activeTab === 'doctors' && (
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2">
                <Heart className="text-secondary" /> Nearby Doctors
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {doctors.map(doctor => (
                  <div key={doctor._id} className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 group">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-16 h-16 bg-secondary/10 rounded-2xl flex items-center justify-center text-secondary font-bold text-xl group-hover:bg-secondary group-hover:text-white transition-colors duration-300">
                        {doctor.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-800">{doctor.name}</h3>
                        <p className="text-sm text-primary font-bold uppercase tracking-wider">{doctor.hospitalName}</p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-500 mb-6">{doctor.district}</p>
                    <button
                      onClick={() => handleBookDoctor(doctor)}
                      className="w-full bg-primary/10 text-primary font-bold py-3 rounded-2xl hover:bg-primary hover:text-white transition flex items-center justify-center gap-2"
                    >
                      <Calendar size={18} /> Book Appointment
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── SCHEMES TAB ── */}
          {activeTab === 'schemes' && (
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2">
                <ShieldCheck className="text-primary" /> Kerala Welfare Schemes
              </h3>
              <div className="space-y-4">
                {schemes.map(scheme => (
                  <a
                    key={scheme.id}
                    href={scheme.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`block bg-gradient-to-br ${scheme.color} p-8 rounded-[32px] text-white shadow-xl hover:shadow-2xl transition-all hover:scale-[1.01] overflow-hidden relative group`}
                  >
                    <div className="relative z-10 flex justify-between items-center">
                      <div className="max-w-xl">
                        <h2 className="text-2xl font-bold mb-2">{scheme.title}</h2>
                        <p className="text-white/80 leading-relaxed">{scheme.desc}</p>
                      </div>
                      <div className="bg-white/20 p-4 rounded-full group-hover:bg-white text-white group-hover:text-primary transition-all">
                        <ExternalLink size={24} />
                      </div>
                    </div>
                    <ShieldCheck className="absolute top-[-20px] right-[-20px] opacity-10 group-hover:rotate-12 transition-transform" size={120} />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* ── HISTORY TAB ── */}
          {activeTab === 'history' && (
            <div className="space-y-8">
              <div className="flex justify-between items-center bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
                  <div className="flex items-center gap-6">
                      <div className="w-16 h-16 bg-primary/10 rounded-3xl flex items-center justify-center text-primary shadow-inner">
                        {loading ? <Activity className="animate-spin" size={32} /> : <ClipboardList size={32} />}
                      </div>
                      <div>
                        <h3 className="text-3xl font-black text-gray-800 tracking-tight">My Medical Journey</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Profile ID: <span className="text-primary">{workerProfile?.workerId || 'Loading...'}</span></p>
                          <span className="w-1 h-1 bg-gray-200 rounded-full"></span>
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Internal ID: <span className="text-gray-300 font-mono text-[8px]">{workerProfile?._id}</span></p>
                        </div>
                      </div>
                  </div>
                  <div className="flex items-center gap-4">
                      <button 
                        onClick={fetchMedicalHistory}
                        disabled={loading}
                        className="bg-gray-50 hover:bg-gray-100 text-gray-500 px-6 py-3 rounded-2xl font-bold text-sm transition-all flex items-center gap-2 disabled:opacity-50"
                      >
                        <Activity size={18} className={loading ? 'animate-spin' : ''} /> {loading ? 'Fetching...' : 'Refresh Records'}
                      </button>
                      <div className="bg-primary text-white px-6 py-3 rounded-2xl shadow-lg shadow-primary/20 font-black text-sm">
                          {medicalHistory?.length || 0} Digital Records Found
                      </div>
                  </div>
              </div>

              {errorMessage && (
                <div className="bg-red-50 border-2 border-red-100 p-8 rounded-[40px] flex items-center gap-6 animate-in slide-in-from-top duration-300">
                   <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center text-red-600 shadow-sm"><AlertCircle size={24} /></div>
                   <div>
                      <h4 className="font-black text-red-800 text-xl tracking-tight uppercase">Connection Error</h4>
                      <p className="text-red-600 font-medium">{errorMessage}</p>
                   </div>
                </div>
              )}

              {loading ? (
                <div className="py-32 text-center bg-white rounded-[60px] border border-gray-100 shadow-sm">
                  <Activity className="animate-spin mx-auto text-primary mb-6" size={64} />
                  <p className="text-gray-400 font-black text-xl uppercase tracking-widest">Accessing Secure Records...</p>
                </div>
              ) : medicalHistory.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {medicalHistory.map(record => (
                    <div key={record._id} className="bg-white p-10 rounded-[40px] shadow-sm border border-gray-100 border-l-[12px] border-l-primary relative overflow-hidden group hover:shadow-2xl transition-all duration-500">
                      <div className="relative z-10">
                        <div className="flex justify-between items-start mb-8">
                          <span className="bg-primary/5 text-primary px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest border border-primary/10">
                            {new Date(record.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}
                          </span>
                          <div className="bg-blue-50 p-3 rounded-2xl text-blue-600">
                            <Stethoscope size={24} />
                          </div>
                        </div>

                        <h4 className="text-3xl font-black text-gray-800 mb-6 group-hover:text-primary transition-colors">{record.diagnosis || 'General Checkup'}</h4>
                        
                        <div className="grid grid-cols-1 gap-6 mb-8">
                          <div className="bg-gray-50/50 p-6 rounded-[32px] border border-gray-100 group-hover:bg-white transition-colors duration-500">
                            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-3 flex items-center gap-2">
                              <Activity size={12} className="text-red-500" /> Symptoms reported
                            </p>
                            <p className="text-gray-800 font-bold leading-relaxed">"{record.symptoms}"</p>
                          </div>
                          <div className="bg-primary/[0.02] p-6 rounded-[32px] border border-primary/10 transition-colors duration-500">
                            <p className="text-[10px] text-primary font-black uppercase tracking-widest mb-3 flex items-center gap-2">
                              <Droplets size={12} className="text-blue-500" /> Prescribed Medicine
                            </p>
                            <p className="text-2xl font-black text-gray-800 tracking-tight">{record.medicine}</p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-6 border-t border-gray-100">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 font-black text-xs">
                              {record.doctor?.name?.slice(0, 2) || 'Dr'}
                            </div>
                            <div>
                              <p className="text-xs font-black text-gray-800 uppercase tracking-widest">{record.doctor?.name}</p>
                              <p className="text-[10px] text-gray-400 font-bold uppercase">{record.doctor?.hospitalName}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <Stethoscope className="absolute bottom-[-30px] right-[-30px] text-primary opacity-[0.03] rotate-12 group-hover:rotate-0 transition-transform duration-700" size={250} />
                    </div>
                  ))}
                </div>
              ) : !errorMessage && (
                <div className="text-center py-24 bg-white rounded-[40px] border-2 border-dashed border-gray-200 shadow-inner">
                  <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <ClipboardList className="text-gray-300" size={48} />
                  </div>
                  <h3 className="text-2xl font-black text-gray-400 italic">No medical journey found yet.</h3>
                  <p className="text-gray-400 mt-2 font-medium">Visit a camp or doctor to start your digital health record.</p>
                </div>
              )}
            </div>
          )}

          {/* ── HEALTH CARD TAB ── */}
          {activeTab === 'healthcard' && (
            <div className="flex items-center justify-center min-h-[60vh]">
              <div className="bg-white rounded-[40px] shadow-2xl border border-gray-100 p-16 text-center max-w-md w-full relative overflow-hidden">
                {showQRCode ? (
                  <div className="animate-in fade-in zoom-in duration-500">
                    <div className="bg-white p-6 rounded-3xl shadow-inner border-4 border-gray-50 flex justify-center mb-8 mx-auto w-fit">
                      <QRCodeSVG 
                        id="health-card-qr"
                        value={workerProfile?.workerId || 'NO-ID'} 
                        size={200}
                        level="H"
                        includeMargin={true}
                      />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">{workerProfile?.name}</h3>
                    <p className="text-primary font-mono font-bold tracking-widest mb-8">{workerProfile?.workerId}</p>
                    
                    <div className="flex gap-3">
                      <button 
                        onClick={() => setShowQRCode(false)}
                        className="flex-grow bg-gray-100 text-gray-600 font-bold py-4 rounded-2xl hover:bg-gray-200 transition"
                      >
                        Close
                      </button>
                      <button 
                        onClick={downloadQRCode}
                        className="flex-grow bg-primary text-white font-bold py-4 rounded-2xl hover:bg-primary-dark transition flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                      >
                        <Download size={18} /> Download PNG
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="w-28 h-28 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-8">
                      <QrCode className="text-primary" size={56} />
                    </div>
                    <h3 className="text-3xl font-bold text-gray-800 mb-3">My Health Card</h3>
                    <p className="text-gray-500 mb-10 leading-relaxed">
                      Access your digital QR code and medical history anytime. Show this at health camps for instant identification.
                    </p>
                    <button 
                      onClick={() => setShowQRCode(true)}
                      className="w-full bg-primary text-white font-bold py-5 rounded-2xl hover:bg-primary-dark transition shadow-xl text-lg hover:scale-[1.02] active:scale-95"
                    >
                      View QR Code
                    </button>
                  </>
                )}
                <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                  <Activity size={100} />
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

    </div>
  );
};

// ── Sub-components ──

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

const StatCard = ({ title, value, icon: Icon, color }) => (
  <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex justify-between items-start group hover:shadow-md transition-all duration-300">
    <div>
      <p className="text-gray-500 text-sm font-medium mb-1">{title}</p>
      <h3 className="text-3xl font-bold text-gray-800">{value}</h3>
    </div>
    <div className={`p-4 rounded-2xl ${color} text-white shadow-lg transform group-hover:scale-110 transition-transform duration-300`}>
      <Icon size={24} />
    </div>
  </div>
);

const CampCard = ({ camp }) => (
  <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 border-l-8 border-l-primary hover:shadow-md transition-all group">
    <h3 className="text-xl font-bold text-gray-800">{camp.area}</h3>
    <p className="text-gray-500 font-medium">{camp.district}</p>
    <div className="mt-4 flex items-center gap-2 text-primary font-bold">
      <Calendar size={18} />
      {new Date(camp.date).toLocaleDateString()}
    </div>
    <button className="w-full mt-6 bg-primary/10 text-primary font-bold py-3 rounded-2xl hover:bg-primary hover:text-white transition flex items-center justify-center gap-2">
      Join Camp <ArrowRight size={18} />
    </button>
  </div>
);

export default WorkerDashboard;
