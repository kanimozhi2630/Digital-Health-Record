import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RegisterDoctor = () => {
  const { setAuthData } = useAuth();
  const [formData, setFormData] = useState({
    name: '', phone: '', email: '', password: '', hospitalName: '',
    medicalRegistrationNumber: '', district: '', hospitalAddress: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await axios.post('/api/doctors/register', formData);
      
      // Establish session
      setAuthData({
        _id: data._id,
        phone: data.phone,
        role: data.role,
        token: data.token
      });

      setSuccess(true);
      alert('Registration Successful! You are logged in. (Verification pending)');
    } catch (err) {
      alert('Registration failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl p-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Doctor <span className="text-secondary">Registration</span></h2>
        <p className="text-gray-600 mb-8">Join the healthcare network and manage patient records securely.</p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input name="name" placeholder="Full Name" onChange={handleChange} required className="input-field" />
            <div className="grid grid-cols-2 gap-2">
              <input name="phone" placeholder="Phone" onChange={handleChange} required className="input-field" />
              <input name="email" type="email" placeholder="Email (Optional)" onChange={handleChange} className="input-field" />
            </div>
            <input name="password" type="password" placeholder="Password" onChange={handleChange} required className="input-field" />
            <input name="medicalRegistrationNumber" placeholder="Medical Reg No." onChange={handleChange} required className="input-field" />
            <input name="hospitalName" placeholder="Hospital Name" onChange={handleChange} className="input-field" />
            <input name="district" placeholder="District" onChange={handleChange} className="input-field" />
          </div>
          <textarea name="hospitalAddress" placeholder="Hospital Full Address" onChange={handleChange} className="input-field min-h-[100px]" />
          
          {success ? (
            <div className="bg-green-50 border border-green-200 p-6 rounded-2xl text-center">
              <h3 className="text-xl font-bold text-green-800 mb-2">Registration Complete!</h3>
              <p className="text-green-700 mb-6">Your profile has been created and is pending admin verification. You can still access your dashboard.</p>
              <Link to="/doctor-dashboard" className="bg-secondary text-white px-8 py-3 rounded-full font-bold shadow-lg hover:bg-secondary-dark transition inline-block">
                View My Dashboard
              </Link>
            </div>
          ) : (
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-secondary hover:bg-secondary-dark text-white font-bold py-4 rounded-xl shadow-lg transition-all"
            >
              {loading ? 'Submitting...' : 'Register as Doctor'}
            </button>
          )}
        </form>
      </div>
      
      <style>{`
        .input-field {
          width: 100%;
          padding: 12px 16px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          outline: none;
          transition: all 0.2s;
        }
        .input-field:focus {
          border-color: #4caf50;
          box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
        }
      `}</style>
    </div>
  );
};

export default RegisterDoctor;
