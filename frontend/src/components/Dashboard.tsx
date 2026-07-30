import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Calendar, Users, Clock, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import { Appointment } from '../types';

interface DashboardStats {
  total: number;
  upcoming: number;
  completed: number;
}

const Dashboard: React.FC = () => {
  const { user, isPatient, isDoctor } = useAuth();
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [stats, setStats] = useState<DashboardStats>({
    total: 0,
    upcoming: 0,
    completed: 0
  });

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async (): Promise<void> => {
    try {
      const response = await axios.get<Appointment[]>('/appointments/my');
      const appointments = response.data;
      setUpcomingAppointments(appointments.filter(a => a.status === 'booked'));
      
      setStats({
        total: appointments.length,
        upcoming: appointments.filter(a => a.status === 'booked').length,
        completed: appointments.filter(a => a.status === 'completed').length
      });
    } catch (error) {
      console.error('Failed to fetch appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRoleSpecificLinks = (): { title: string; description: string; icon: React.ElementType; link: string }[] => {
    if (isPatient) {
      return [
        { title: 'Find a Doctor', description: 'Search and book appointments', icon: Users, link: '/search-doctors' },
        { title: 'My Appointments', description: 'View and manage bookings', icon: Calendar, link: '/my-appointments' },
      ];
    } else if (isDoctor) {
      return [
        { title: 'My Schedule', description: 'View your appointments', icon: Calendar, link: '/doctor-schedule' },
        { title: 'All Appointments', description: 'Manage all your bookings', icon: Clock, link: '/my-appointments' },
      ];
    }
    return [];
  };

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">
          Welcome back, {user?.full_name}!
        </h1>
        <p className="text-blue-100">
          {isPatient && 'Find and book appointments with your preferred doctors'}
          {isDoctor && 'Manage your schedule and appointments'}
        </p>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Appointments</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{stats.total}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <Calendar className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Upcoming</p>
              <p className="text-2xl font-bold text-green-600 mt-1">{stats.upcoming}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <Clock className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{stats.completed}</p>
            </div>
            <div className="bg-gray-100 p-3 rounded-full">
              <Calendar className="h-6 w-6 text-gray-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {getRoleSpecificLinks().map((item, index) => {
            const Icon = item.icon;
            return (
              <Link
                key={index}
                to={item.link}
                className="bg-white rounded-lg shadow-md p-6 border border-gray-100 hover:shadow-lg transition-shadow group"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="bg-blue-50 p-3 rounded-full w-fit mb-3">
                      <Icon className="h-6 w-6 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800">{item.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Upcoming Appointments */}
      {upcomingAppointments.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Upcoming Appointments</h2>
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="divide-y divide-gray-200">
              {upcomingAppointments.slice(0, 3).map((appointment) => (
                <div key={appointment.id} className="p-4 hover:bg-gray-50">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-gray-800">
                        Dr. {appointment.doctor.user.full_name}
                      </p>
                      <p className="text-sm text-gray-600">
                        {format(new Date(appointment.start_time), 'PPP')} at {' '}
                        {format(new Date(appointment.start_time), 'h:mm a')}
                      </p>
                      <p className="text-sm text-gray-500">
                        Specialty: {appointment.doctor.specialty}
                      </p>
                    </div>
                    <Link
                      to="/my-appointments"
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;