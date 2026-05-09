import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { User, Phone, Building, MapPin, Save, ArrowLeft, Loader2, Camera, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DoctorProfileEdit = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    hospitalName: '',
    district: '',
    hospitalAddress: '',
    medicalRegistrationNumber: '',
    profileImage: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await axios.get('/api/doctors/profile');
      setFormData({
        name: data.name || '',
        phone: data.phone || '',
        hospitalName: data.hospitalName || '',
        district: data.district || '',
        hospitalAddress: data.hospitalAddress || '',
        medicalRegistrationNumber: data.medicalRegistrationNumber || '',
        profileImage: data.profileImage || ''
      });
      setLoading(false);
    } catch (err) {
      setError('Failed to load profile data.');
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
          const img = new Image();
          img.onload = () => {
              // Compression Logic
              const canvas = document.createElement('canvas');
              let width = img.width;
              let height = img.height;
              
              // Max dimensions 800x800
              const MAX_SIZE = 800;
              if (width > height) {
                  if (width > MAX_SIZE) {
                      height *= MAX_SIZE / width;
                      width = MAX_SIZE;
                  }
              } else {
                  if (height > MAX_SIZE) {
                      width *= MAX_SIZE / height;
                      height = MAX_SIZE;
                  }
              }

              canvas.width = width;
              canvas.height = height;
              const ctx = canvas.getContext('2d');
              ctx.drawImage(img, 0, 0, width, height);
              
              const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
              setFormData({ ...formData, profileImage: compressedBase64 });
          };
          img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setFormData({ ...formData, profileImage: '' });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      await axios.put('/api/doctors/profile', formData);
      setSuccess('Profile updated successfully!');
      setTimeout(() => {
        navigate('/doctor-dashboard');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="animate-spin text-primary" size={48} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <button 
            onClick={() => navigate('/doctor-dashboard')}
            className="flex items-center gap-2 text-gray-500 hover:text-primary transition-colors font-bold group"
          >
            <div className="p-2 bg-white rounded-xl shadow-sm group-hover:bg-primary/10 tracking-tight transition-all">
                <ArrowLeft size={18} />
            </div>
            <span>Back to Dashboard</span>
          </button>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Edit <span className="text-primary">Medical Profile</span></h1>
        </div>

        <div className="bg-white rounded-[40px] shadow-2xl overflow-hidden border border-gray-100">
          <div className="bg-primary p-12 text-white relative overflow-hidden">
            <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
              {/* Profile Image Picker */}
              <div className="relative">
                <div className="w-32 h-32 rounded-[32px] overflow-hidden border-4 border-white/20 bg-white/10 flex items-center justify-center text-4xl font-black shadow-inner">
                  {formData.profileImage ? (
                    <img src={formData.profileImage} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    formData.name?.slice(0, 1) || 'Dr'
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-[-10px] right-[-10px] bg-white text-primary p-3 rounded-2xl shadow-xl hover:scale-110 active:scale-95 transition-all border-2 border-primary/5"
                >
                  <Camera size={20} />
                </button>
                {formData.profileImage && (
                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute top-[-10px] right-[-10px] bg-red-500 text-white p-2 rounded-xl shadow-lg hover:scale-110 transition-all border-2 border-white/20"
                  >
                    <X size={14} />
                  </button>
                )}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageChange}
                  accept="image/*"
                  className="hidden"
                />
              </div>

              <div>
                <h2 className="text-4xl font-black mb-2 tracking-tight">Doctor Details</h2>
                <p className="opacity-80 font-medium">Professional identity and contact management</p>
              </div>
            </div>
            <User className="absolute right-[-40px] top-[-40px] opacity-10 rotate-12" size={200} />
          </div>

          <form onSubmit={handleSubmit} className="p-10 space-y-8">
            {error && (
              <div className="bg-red-50 text-red-600 p-5 rounded-2xl border border-red-100 font-bold text-sm flex items-center gap-3">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                {error}
              </div>
            )}
            {success && (
              <div className="bg-green-50 text-green-600 p-5 rounded-2xl border border-green-100 font-bold text-sm flex items-center gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                {success}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Full Name */}
              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-500 ml-2 uppercase tracking-widest">Full Name</label>
                <div className="relative">
                  <User className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="edit-input"
                    placeholder="Dr. Full Name"
                    required
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-500 ml-2 uppercase tracking-widest">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="edit-input"
                    placeholder="+91 000 000 0000"
                    required
                  />
                </div>
              </div>

              {/* Hospital Name */}
              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-500 ml-2 uppercase tracking-widest">Hospital/Clinic Name</label>
                <div className="relative">
                  <Building className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    name="hospitalName"
                    value={formData.hospitalName}
                    onChange={handleChange}
                    className="edit-input"
                    placeholder="e.g. Kerala Gen Hospital"
                  />
                </div>
              </div>

              {/* Medical Reg No (Read Only) */}
              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-400 ml-2 uppercase tracking-widest opacity-60">Medical Registration Number</label>
                <div className="relative opacity-60">
                  <Building className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                  <input
                    type="text"
                    value={formData.medicalRegistrationNumber}
                    className="edit-input bg-gray-50 border-dashed cursor-not-allowed"
                    readOnly
                  />
                </div>
              </div>

              {/* District */}
              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-500 ml-2 uppercase tracking-widest">Practice District</label>
                <div className="relative">
                  <MapPin className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <select
                    name="district"
                    value={formData.district}
                    onChange={handleChange}
                    className="edit-input appearance-none"
                  >
                    <option value="">Select District</option>
                    <option value="Thiruvananthapuram">Thiruvananthapuram</option>
                    <option value="Kollam">Kollam</option>
                    <option value="Pathanamthitta">Pathanamthitta</option>
                    <option value="Alappuzha">Alappuzha</option>
                    <option value="Idukki">Idukki</option>
                    <option value="Thrissur">Thrissur</option>
                    <option value="Palakkad">Palakkad</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Hospital Address */}
            <div className="space-y-3">
              <label className="text-[11px] font-black text-gray-500 ml-2 uppercase tracking-widest">Hospital Full Address</label>
              <div className="relative">
                <MapPin className="absolute left-6 top-6 text-gray-400" size={18} />
                <textarea
                  name="hospitalAddress"
                  value={formData.hospitalAddress}
                  onChange={handleChange}
                  className="edit-input min-h-[140px] pt-6 pr-6 shadow-inner"
                  placeholder="Street, Locality, PIN..."
                />
              </div>
            </div>

            <div className="pt-8 text-center">
              <button
                type="submit"
                disabled={saving}
                className="w-full bg-primary hover:bg-primary-dark text-white font-black py-6 rounded-[28px] shadow-2xl shadow-primary/30 transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-4 text-xl uppercase tracking-widest disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 className="animate-spin" size={24} />
                    Securing Database...
                  </>
                ) : (
                  <>
                    <Save size={26} />
                    Confirm Permanent Profile
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      <style>{`
        .edit-input {
          width: 100%;
          padding: 20px 20px 20px 60px;
          border-radius: 24px;
          border: 2px solid #f1f5f9;
          outline: none;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          font-weight: 700;
          background: #f8fafc;
          color: #1e293b;
          font-size: 16px;
        }
        .edit-input:focus {
          border-color: #009688;
          background: white;
          box-shadow: 0 10px 30px -5px rgba(0, 150, 136, 0.1);
        }
        .edit-input::placeholder {
           color: #cbd5e1;
           font-weight: 500;
        }
      `}</style>
    </div>
  );
};

export default DoctorProfileEdit;
