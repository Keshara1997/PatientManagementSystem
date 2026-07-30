import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Calendar, Search, User, LogOut, Stethoscope } from 'lucide-react';

const Navbar: React.FC = () => {
  const { user, logout, isAuthenticated, isPatient, isDoctor } = useAuth();
  const navigate = useNavigate();

  const handleLogout = (): void => {
    logout();
    navigate('/login');
  };

  if (!isAuthenticated) {
    return (
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="container mx-auto px-4 py-3">
          <div className="flex justify-between items-center">
            <Link to="/" className="flex items-center space-x-2">
              <Stethoscope className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-800">ClinicApp</span>
            </Link>
            <div className="space-x-4">
              <Link to="/login" className="btn-secondary">Login</Link>
              <Link to="/register" className="btn-primary">Register</Link>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="container mx-auto px-4 py-3">
        <div className="flex justify-between items-center">
          <Link to="/dashboard" className="flex items-center space-x-2">
            <Stethoscope className="h-8 w-8 text-blue-600" />
            <span className="text-xl font-bold text-gray-800">ClinicApp</span>
          </Link>

          <div className="flex items-center space-x-6">
            <Link to="/dashboard" className="text-gray-600 hover:text-gray-900">Dashboard</Link>
            
            {isPatient && (
              <Link to="/search-doctors" className="flex items-center space-x-1 text-gray-600 hover:text-gray-900">
                <Search className="h-4 w-4" />
                <span>Find Doctors</span>
              </Link>
            )}
            
            <Link to="/my-appointments" className="flex items-center space-x-1 text-gray-600 hover:text-gray-900">
              <Calendar className="h-4 w-4" />
              <span>My Appointments</span>
            </Link>
            
            {isDoctor && (
              <Link to="/doctor-schedule" className="flex items-center space-x-1 text-gray-600 hover:text-gray-900">
                <Calendar className="h-4 w-4" />
                <span>My Schedule</span>
              </Link>
            )}
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <User className="h-5 w-5 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">{user?.full_name}</span>
              <span className="text-xs bg-gray-200 px-2 py-1 rounded-full text-gray-600 capitalize">{user?.role}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-1 text-gray-600 hover:text-red-600 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;