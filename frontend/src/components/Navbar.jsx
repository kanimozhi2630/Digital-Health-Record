import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md z-40 border-b border-gray-100 px-8 py-4 flex justify-between items-center transition-all">
      <Link to="/" className="flex items-center gap-2">
        <div className="bg-primary p-2 rounded-lg text-white">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 000 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
          </svg>
        </div>
        <span className="text-xl font-bold text-gray-800 tracking-tight">HealthDoc Pro</span>
      </Link>
      
      <div className="flex items-center gap-6">
        {!user ? (
          <>
            <Link to="/login" className="text-gray-600 font-semibold hover:text-primary transition">Login</Link>
            <Link to="/register-worker" className="text-primary font-bold hover:text-primary-dark transition">Worker Join</Link>
            <Link to="/register-doctor" className="bg-secondary text-white font-bold px-5 py-2 rounded-full hover:bg-secondary-dark transition shadow-md">Doctor Portal</Link>
          </>
        ) : (
          <>
            <span className="text-gray-500 text-sm hidden md:inline">Logged in as <strong className="text-gray-800">{user.role}</strong></span>
            <button 
              onClick={handleLogout}
              className="text-red-500 font-bold hover:text-red-700 transition"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
