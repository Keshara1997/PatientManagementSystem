import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, addDays } from 'date-fns';
import toast from 'react-hot-toast';
import { Calendar, ChevronLeft, ChevronRight, Clock, User, Settings } from 'lucide-react';
import { Appointment, Doctor } from '../../types';
import ManageAvailability from './ManageAvailability';

const DoctorSchedule: React.FC = () => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [showAvailability, setShowAvailability] = useState<boolean>(false);
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const { user } = useAuth();

  // Get week days
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  useEffect(() => {
    fetchDoctorProfile();
  }, []);

  useEffect(() => {
    if (doctor) {
      fetchSchedule();
    }
  }, [currentDate, doctor]);

  const fetchDoctorProfile = async (): Promise<void> => {
    try {
      const response = await axios.get<Doctor[]>('/doctors');
      const doctorData = response.data.find(d => d.user_id === user?.id);
      if (doctorData) {
        setDoctor(doctorData);
      } else {
        toast.error('Doctor profile not found');
      }
    } catch (error) {
      toast.error('Failed to load doctor profile');
    }
  };

  const fetchSchedule = async (): Promise<void> => {
    if (!doctor) return;
    
    setLoading(true);
    try {
      // Get appointments for the week
      const allAppointments: Appointment[] = [];
      for (const day of weekDays) {
        const dateStr = format(day, 'yyyy-MM-dd');
        try {
          const response = await axios.get<Appointment[]>(
            `/appointments/doctor/${doctor.id}/schedule?date=${dateStr}`
          );
          allAppointments.push(...response.data);
        } catch (error) {
          console.error(`Failed to fetch appointments for ${dateStr}:`, error);
        }
      }
      
      setAppointments(allAppointments);
      
      // Set selected day to today if in week, otherwise first day
      if (weekDays.some(day => isSameDay(day, new Date()))) {
        setSelectedDay(new Date());
      } else {
        setSelectedDay(weekDays[0]);
      }
    } catch (error) {
      toast.error('Failed to load schedule');
    } finally {
      setLoading(false);
    }
  };

  const getAppointmentsForDay = (date: Date): Appointment[] => {
    return appointments
      .filter(a => isSameDay(new Date(a.start_time), date))
      .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'booked': return 'bg-blue-100 border-blue-400 text-blue-800';
      case 'cancelled': return 'bg-red-100 border-red-400 text-red-800';
      case 'completed': return 'bg-green-100 border-green-400 text-green-800';
      default: return 'bg-gray-100 border-gray-400 text-gray-800';
    }
  };

  const navigateWeek = (direction: number): void => {
    setCurrentDate(prev => addDays(prev, direction * 7));
  };

  const dayAppointments = selectedDay ? getAppointmentsForDay(selectedDay) : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
              <Calendar className="h-8 w-8 text-blue-600" />
              My Schedule
            </h1>
            <p className="text-gray-600 mt-1">View and manage your appointments</p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowAvailability(!showAvailability)}
              className="btn-secondary flex items-center gap-2"
            >
              <Settings className="h-4 w-4" />
              {showAvailability ? 'View Schedule' : 'Manage Availability'}
            </button>
            <button onClick={() => navigateWeek(-1)} className="p-2 hover:bg-gray-100 rounded-lg transition">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <span className="text-sm font-medium text-gray-600">
              {format(weekStart, 'MMM d')} - {format(weekEnd, 'MMM d, yyyy')}
            </span>
            <button onClick={() => navigateWeek(1)} className="p-2 hover:bg-gray-100 rounded-lg transition">
              <ChevronRight className="h-5 w-5" />
            </button>
            <button
              onClick={() => setCurrentDate(new Date())}
              className="btn-secondary text-sm px-4 py-2"
            >
              Today
            </button>
          </div>
        </div>
      </div>

      {showAvailability ? (
        <ManageAvailability />
      ) : (
        <>
          {/* Week View */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="grid grid-cols-7 gap-px bg-gray-200">
              {weekDays.map((day) => {
                const isToday = isSameDay(day, new Date());
                const isSelected = selectedDay && isSameDay(day, selectedDay);
                const dayAppointments = getAppointmentsForDay(day);
                
                return (
                  <button
                    key={day.toString()}
                    onClick={() => setSelectedDay(day)}
                    className={`p-3 text-center transition ${
                      isSelected ? 'bg-blue-50' : 'bg-white hover:bg-gray-50'
                    } ${isToday ? 'border-b-2 border-blue-600' : ''}`}
                  >
                    <p className={`text-sm font-medium ${isToday ? 'text-blue-600' : 'text-gray-600'}`}>
                      {format(day, 'EEE')}
                    </p>
                    <p className={`text-2xl font-bold mt-1 ${
                      isToday ? 'text-blue-600' : 'text-gray-800'
                    }`}>
                      {format(day, 'd')}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {dayAppointments.length} appt{dayAppointments.length !== 1 ? 's' : ''}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Day Details */}
          {selectedDay && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center gap-3 mb-4">
                <Calendar className="h-6 w-6 text-blue-600" />
                <h2 className="text-xl font-semibold text-gray-800">
                  {format(selectedDay, 'EEEE, MMMM d, yyyy')}
                </h2>
                {isSameDay(selectedDay, new Date()) && (
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full font-medium">
                    Today
                  </span>
                )}
              </div>

              {loading ? (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : dayAppointments.length === 0 ? (
                <div className="text-center py-12">
                  <Clock className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">No appointments scheduled for this day</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {dayAppointments.map((appointment) => (
                    <div
                      key={appointment.id}
                      className={`border-l-4 p-4 rounded-r-lg ${getStatusColor(appointment.status)}`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-gray-800">
                              {appointment.patient.user.full_name}
                            </span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              appointment.status === 'booked' ? 'bg-blue-200 text-blue-800' :
                              appointment.status === 'cancelled' ? 'bg-red-200 text-red-800' :
                              'bg-green-200 text-green-800'
                            }`}>
                              {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                            </span>
                          </div>
                          <div className="mt-2 flex items-center gap-4 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {format(new Date(appointment.start_time), 'h:mm a')} - 
                              {format(new Date(appointment.end_time), 'h:mm a')}
                            </span>
                            <span className="flex items-center gap-1">
                              <User className="h-4 w-4" />
                              Patient ID: {appointment.patient_id}
                            </span>
                          </div>
                          {appointment.notes && (
                            <p className="text-sm text-gray-500 mt-2">
                              Notes: {appointment.notes}
                            </p>
                          )}
                        </div>
                        
                        {appointment.status === 'booked' && (
                          <div className="flex gap-2">
                            <button
                              onClick={async () => {
                                try {
                                  await axios.put(`/appointments/${appointment.id}/cancel`);
                                  toast.success('Appointment cancelled');
                                  fetchSchedule();
                                } catch (error) {
                                  toast.error('Failed to cancel appointment');
                                }
                              }}
                              className="text-sm text-red-600 hover:text-red-800 font-medium"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default DoctorSchedule;