import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { format, isPast } from 'date-fns';
import toast from 'react-hot-toast';
import { Calendar, Clock, User, Stethoscope, XCircle, CheckCircle, AlertCircle } from 'lucide-react';
import { Appointment, AppointmentStatus } from '../../types';

const MyAppointments: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filter, setFilter] = useState<string>('all');
  const { user, isPatient, isDoctor } = useAuth();

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async (): Promise<void> => {
    try {
      const response = await axios.get<Appointment[]>('/appointments/my');
      setAppointments(response.data);
    } catch (error) {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (appointmentId: number): Promise<void> => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) {
      return;
    }

    try {
      await axios.put(`/appointments/${appointmentId}/cancel`);
      toast.success('Appointment cancelled successfully');
      fetchAppointments();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to cancel appointment');
    }
  };

  const getStatusBadge = (status: AppointmentStatus): JSX.Element => {
    const badges: Record<AppointmentStatus, { color: string; icon: React.ElementType }> = {
      [AppointmentStatus.BOOKED]: { color: 'bg-blue-100 text-blue-800', icon: Clock },
      [AppointmentStatus.CANCELLED]: { color: 'bg-red-100 text-red-800', icon: XCircle },
      [AppointmentStatus.COMPLETED]: { color: 'bg-green-100 text-green-800', icon: CheckCircle },
    };
    
    const badge = badges[status];
    const Icon = badge.icon;
    
    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${badge.color}`}>
        <Icon className="h-3 w-3" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getFilteredAppointments = (): Appointment[] => {
    if (filter === 'all') return appointments;
    return appointments.filter(a => a.status === filter);
  };

  const filteredAppointments = getFilteredAppointments();

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
          <Calendar className="h-8 w-8 text-blue-600" />
          My Appointments
        </h1>
        <p className="text-gray-600 mt-2">
          {isPatient ? 'View and manage all your appointments' : 'Manage all your patient appointments'}
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-md p-4">
        <div className="flex flex-wrap gap-2">
          {['all', 'booked', 'completed', 'cancelled'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                filter === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Appointments List */}
      {filteredAppointments.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-800">No appointments found</h3>
          <p className="text-gray-500 mt-1">
            {filter === 'all' 
              ? 'You don\'t have any appointments yet' 
              : `No ${filter} appointments to display`}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAppointments.map((appointment) => {
            const isPastAppointment = isPast(new Date(appointment.start_time));
            const isBooked = appointment.status === AppointmentStatus.BOOKED;
            const canCancel = isBooked && !isPastAppointment;
            
            return (
              <div key={appointment.id} className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-start gap-4">
                      <div className="bg-blue-50 p-3 rounded-full">
                        {isPatient ? (
                          <Stethoscope className="h-6 w-6 text-blue-600" />
                        ) : (
                          <User className="h-6 w-6 text-blue-600" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-3 flex-wrap">
                          <h3 className="text-lg font-semibold text-gray-800">
                            {isPatient 
                              ? `Dr. ${appointment.doctor.user.full_name}`
                              : `${appointment.patient.user.full_name}`
                            }
                          </h3>
                          {getStatusBadge(appointment.status)}
                        </div>
                        <div className="mt-2 space-y-1">
                          <p className="text-sm text-gray-600 flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            {format(new Date(appointment.start_time), 'EEEE, MMMM d, yyyy')}
                          </p>
                          <p className="text-sm text-gray-600 flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            {format(new Date(appointment.start_time), 'h:mm a')} - 
                            {format(new Date(appointment.end_time), 'h:mm a')}
                          </p>
                          {isPatient && (
                            <p className="text-sm text-gray-500">
                              Specialty: {appointment.doctor.specialty}
                            </p>
                          )}
                        </div>
                        {appointment.notes && (
                          <p className="text-sm text-gray-500 mt-2">
                            Notes: {appointment.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    {canCancel && (
                      <button
                        onClick={() => handleCancel(appointment.id)}
                        className="btn-danger px-4 py-2 text-sm"
                      >
                        <XCircle className="h-4 w-4 inline mr-1" />
                        Cancel
                      </button>
                    )}
                    {!canCancel && appointment.status === AppointmentStatus.BOOKED && (
                      <button
                        disabled
                        className="px-4 py-2 bg-gray-100 text-gray-400 rounded-lg text-sm cursor-not-allowed"
                      >
                        <AlertCircle className="h-4 w-4 inline mr-1" />
                        Cannot Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyAppointments;