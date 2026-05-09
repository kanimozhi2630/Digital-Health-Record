import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { User, MapPin, Briefcase, Phone, Save, ArrowLeft, Camera, X } from 'lucide-react';

const ProfileEdit = () => {
  const [formData, setFormData] = useState({
    name: '', phone: '', employerDetails: '',
    district: '', area: '', age: '', gender: '', 
    bloodGroup: '', emergencyContact: '', profileImage: '', allergicCondition: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await axios.get('/api/workers/profile');
      setFormData({
        name: data.name || '',
        phone: data.phone || '',
        employerDetails: data.employerDetails || '',
        district: data.district || '',
        area: data.area || '',
        age: data.age || '',
        gender: data.gender || '',
        bloodGroup: data.bloodGroup || '',
        emergencyContact: data.emergencyContact || '',
        profileImage: data.profileImage || '',
        allergicCondition: data.allergicCondition || ''
      });
    } catch (err) {
      console.error(err);
      alert('Error fetching profile data');
    } finally {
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
    try {
      await axios.put('/api/workers/profile', formData);
      alert('Profile updated successfully!');
      navigate('/worker-dashboard');
    } catch (err) {
      alert('Update failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
  </div>;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <button 
          onClick={() => navigate('/worker-dashboard')}
          className="flex items-center gap-2 text-gray-600 hover:text-primary mb-8 transition-colors font-medium group"
        >
          <div className="p-2 bg-white rounded-xl shadow-sm group-hover:bg-primary/10 transition-colors">
            <ArrowLeft size={18} />
          </div>
          Back to Dashboard
        </button>

        <div className="bg-white rounded-[40px] shadow-2xl overflow-hidden border border-gray-100">
          <div className="bg-primary p-12 text-white relative overflow-hidden">
            <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
              {/* Profile Image Picker */}
              <div className="relative">
                <div className="w-32 h-32 rounded-[32px] overflow-hidden border-4 border-white/20 bg-white/10 flex items-center justify-center text-4xl font-black shadow-inner">
                  {formData.profileImage ? (
                    <img src={formData.profileImage} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    formData.name?.slice(0, 1) || 'W'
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
                <h2 className="text-4xl font-black tracking-tight leading-none mb-2">My Profile</h2>
                <p className="opacity-80 text-lg font-medium">Update your digital identity & medical details</p>
              </div>
            </div>
            {/* Background design */}
            <div className="absolute top-[-50px] right-[-50px] w-64 h-64 bg-white/10 rounded-full blur-[100px]"></div>
          </div>

          <form onSubmit={handleSubmit} className="p-10 space-y-10">
            {/* Personal Section */}
            <div>
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-8 pb-4 border-b border-gray-50 flex items-center gap-3">
                <span className="w-8 h-8 rounded-lg bg-primary/5 flex items-center justify-center text-primary"><User size={16} /></span>
                Personal Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[11px] font-black text-gray-500 ml-2 uppercase tracking-wider">Full Name</label>
                  <input name="name" value={formData.name} onChange={handleChange} required className="edit-field" placeholder="Register Name" />
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] font-black text-gray-500 ml-2 uppercase tracking-wider">Phone Number</label>
                  <input name="phone" value={formData.phone} onChange={handleChange} required className="edit-field" placeholder="+91 000 000 0000" />
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] font-black text-gray-500 ml-2 uppercase tracking-wider">Age</label>
                  <input type="number" name="age" value={formData.age} onChange={handleChange} className="edit-field" placeholder="Years" />
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] font-black text-gray-500 ml-2 uppercase tracking-wider">Gender</label>
                  <select name="gender" value={formData.gender} onChange={handleChange} className="edit-field appearance-none">
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="space-y-3 md:col-span-2">
                  <label className="text-[11px] font-black text-gray-500 ml-2 uppercase tracking-wider">Blood Group</label>
                  <input name="bloodGroup" value={formData.bloodGroup} onChange={handleChange} className="edit-field" placeholder="e.g. O+ Positive" />
                </div>
                <div className="space-y-3 md:col-span-2">
                  <label className="text-[11px] font-black text-gray-500 ml-2 uppercase tracking-wider">Allergic Conditions</label>
                  <input name="allergicCondition" value={formData.allergicCondition} onChange={handleChange} className="edit-field border-red-100 bg-red-50/20" placeholder="e.g. Penicillin, Peanuts, Pollen..." />
                </div>
              </div>
            </div>

            {/* Location Section */}
            <div>
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-8 pb-4 border-b border-gray-50 flex items-center gap-3">
                <span className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600"><MapPin size={16} /></span>
                Work & Location
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[11px] font-black text-gray-500 ml-2 uppercase tracking-wider">District</label>
                  <select name="district" value={formData.district} onChange={handleChange} className="edit-field">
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
                <div className="space-y-3">
                  <label className="text-[11px] font-black text-gray-500 ml-2 uppercase tracking-wider">Area</label>
                  <input name="area" value={formData.area} onChange={handleChange} className="edit-field" placeholder="Specific locality" />
                </div>
                <div className="space-y-3 md:col-span-2">
                  <label className="text-[11px] font-black text-gray-500 ml-2 uppercase tracking-wider">Employer details</label>
                  <textarea name="employerDetails" value={formData.employerDetails} onChange={handleChange} rows="2" className="edit-field pt-4" placeholder="Contractor or Company name..." />
                </div>
              </div>
            </div>

            {/* Emergency Section */}
            <div>
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-8 pb-4 border-b border-gray-50 flex items-center gap-3">
                <span className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center text-orange-600"><Phone size={16} /></span>
                SOS / Emergency
              </h3>
              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-500 ml-2 uppercase tracking-wider">Emergency Phone Number</label>
                <input name="emergencyContact" value={formData.emergencyContact} onChange={handleChange} className="edit-field" placeholder="Family or Friend's contact" />
              </div>
            </div>

            <div className="pt-6">
              <button
                type="submit"
                disabled={saving}
                className="w-full bg-primary hover:bg-primary-dark text-white font-black py-5 rounded-[24px] shadow-2xl shadow-primary/30 transition-all flex items-center justify-center gap-3 text-lg uppercase tracking-[0.1em] hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
              >
                {saving ? (
                   <div className="flex items-center gap-2">
                     <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                     Securing Profile...
                   </div>
                ) : <><Save size={24} /> Save Updated Profile</>}
              </button>
            </div>
          </form>
        </div>
      </div>

      <style>{`
        .edit-field {
          width: 100%;
          padding: 18px 22px;
          border-radius: 20px;
          border: 2px solid #f1f5f9;
          outline: none;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          background: #f8fafc;
          font-weight: 700;
          color: #1e293b;
          font-size: 15px;
        }
        .edit-field:focus {
          border-color: #009688;
          background: white;
          box-shadow: 0 10px 25px -5px rgba(0, 150, 136, 0.1);
        }
        .edit-field::placeholder {
          color: #94a3b8;
          font-weight: 500;
        }
      `}</style>
    </div>
  );
};

export default ProfileEdit;
