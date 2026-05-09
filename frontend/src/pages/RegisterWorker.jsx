import React, { useState } from 'react';
import axios from 'axios';
import { QRCodeCanvas } from 'qrcode.react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RegisterWorker = () => {
  const { setAuthData } = useAuth();
  const [formData, setFormData] = useState({
    name: '', phone: '', email: '', password: '', employerDetails: '',
    district: '', area: '', age: '', gender: '', bloodGroup: '', emergencyContact: '', allergicCondition: ''
  });
  const [qrCodeData, setQrCodeData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await axios.post('/api/workers/register', formData);
      
      // Establish session
      setAuthData({
        _id: data._id,
        phone: data.phone,
        role: data.role,
        token: data.token
      });

      setQrCodeData({
        workerId: data.worker.workerId,
        name: data.worker.name,
        bloodGroup: data.worker.bloodGroup,
        emergencyContact: data.worker.emergencyContact
      });
      alert('Registration Successful! You are now logged in.');
    } catch (err) {
      alert('Registration failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const downloadQR = () => {
    const canvas = document.getElementById('qr-canvas');
    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = url;
    link.download = `HealthDoc_QR_${formData.name}.png`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 flex flex-col items-center">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row">
        {/* Form Section */}
        <div className="p-8 md:w-2/3 border-r border-gray-100">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">Migrant Worker <span className="text-primary">Registration</span></h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input name="name" placeholder="Full Name" onChange={handleChange} required className="input-field" />
            <div className="grid grid-cols-2 gap-2">
              <input name="phone" placeholder="Phone" onChange={handleChange} required className="input-field" />
              <input name="email" type="email" placeholder="Email (Optional)" onChange={handleChange} className="input-field" />
            </div>
            <input name="password" type="password" placeholder="Password" onChange={handleChange} required className="input-field" />
            <input name="age" type="number" placeholder="Age" onChange={handleChange} className="input-field" />
            <select name="gender" onChange={handleChange} className="input-field">
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
            <input name="bloodGroup" placeholder="Blood Group" onChange={handleChange} className="input-field" />
            <input name="district" placeholder="District" onChange={handleChange} className="input-field" />
            <input name="area" placeholder="Area" onChange={handleChange} className="input-field" />
            <input name="allergicCondition" placeholder="Allergic Conditions (e.g. Peanuts, Aspirin)" onChange={handleChange} className="input-field md:col-span-2 shadow-inner bg-red-50/30" />
            <input name="employerDetails" placeholder="Employer Details" onChange={handleChange} className="input-field md:col-span-2" />
            <input name="emergencyContact" placeholder="Emergency Contact Number" onChange={handleChange} className="input-field md:col-span-2" />
            
            <button
              type="submit"
              disabled={loading}
              className="md:col-span-2 bg-primary hover:bg-primary-dark text-white font-bold py-4 rounded-xl shadow-lg transition-all"
            >
              {loading ? 'Processing...' : 'Register and Generate QR'}
            </button>
          </form>
        </div>

        {/* QR Display Section */}
        <div className="p-8 md:w-1/3 bg-gray-50 flex flex-col items-center justify-center text-center">
          {qrCodeData ? (
            <div className="animate-in fade-in zoom-in duration-500">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Your Health QR Code</h3>
              <div className="bg-white p-4 rounded-xl shadow-md mb-6">
                <QRCodeCanvas
                  id="qr-canvas"
                  value={JSON.stringify(qrCodeData)}
                  size={200}
                  level="H"
                  includeMargin={true}
                />
              </div>
              <p className="text-sm text-gray-600 mb-4">Worker ID: {qrCodeData.workerId.substring(0, 8)}...</p>
              <button
                onClick={downloadQR}
                className="bg-secondary hover:bg-secondary-dark text-white px-6 py-2 rounded-full font-bold shadow transition"
              >
                Download PNG
              </button>
              <Link
                to="/worker-dashboard"
                className="block mt-4 text-primary font-bold hover:underline"
              >
                Go to Dashboard →
              </Link>
            </div>
          ) : (
            <div className="text-gray-400 italic">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
              QR code will appear here after registration
            </div>
          )}
        </div>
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
          border-color: #009688;
          box-shadow: 0 0 0 3px rgba(0, 150, 136, 0.1);
        }
      `}</style>
    </div>
  );
};

export default RegisterWorker;
