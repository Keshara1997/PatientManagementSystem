
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/Common/ProtectedRoute';

import Dashboard from './components/Dashboard';
import DoctorSearch from './components/Patients/DoctorSearch';
import MyAppointments from './components/Common/MyAppointments';
import DoctorSchedule from './components/Doctors/DoctorSchedule';
import Navbar from './components/Common/Navbar';
import { UserRole } from './types';
import Login from './components/Auth/login/Login';
import Register from './components/Auth/login/Register';

function App(): JSX.Element {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <main className="container mx-auto px-4 py-8 max-w-7xl">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/" element={<Navigate to="/dashboard" />} />
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="/search-doctors" element={
                <ProtectedRoute requiredRole={UserRole.PATIENT}>
                  <DoctorSearch />
                </ProtectedRoute>
              } />
              <Route path="/my-appointments" element={
                <ProtectedRoute>
                  <MyAppointments />
                </ProtectedRoute>
              } />
              <Route path="/doctor-schedule" element={
                <ProtectedRoute requiredRole={UserRole.DOCTOR}>
                  <DoctorSchedule />
                </ProtectedRoute>
              } />
            </Routes>
          </main>
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#4ade80',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 4000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;