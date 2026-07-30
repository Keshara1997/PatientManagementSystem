import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { Search, Calendar, Clock, User, Stethoscope } from 'lucide-react';
import { Doctor, AvailableSlot } from '../../types';

const DoctorSearch: React.FC = () => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [availableSlots, setAvailableSlots] = useState<AvailableSlot[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [bookingLoading, setBookingLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const { user } = useAuth();

  useEffect(() => {
    fetchDoctors();
    // Set default date to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setSelectedDate(format(tomorrow, 'yyyy-MM-dd'));
  }, []);

  const fetchDoctors = async (): Promise<void> => {
    try {
      const response = await axios.get<Doctor[]>('/doctors');
      setDoctors(response.data);
    } catch (error) {
      setError('Failed to fetch doctors');
      toast.error('Failed to load doctors');
    }
  };

  const searchDoctors = async (): Promise<void> => {
    if (!searchTerm.trim()) {
      fetchDoctors();
      return;
    }
    
    try {
      setLoading(true);
      const response = await axios.get<Doctor[]>(`/doctors?specialty=${searchTerm}`);
      setDoctors(response.data);
      if (response.data.length === 0) {
        toast.info('No doctors found with that specialty');
      }
    } catch (error) {
      setError('Failed to search doctors');
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableSlots = async (doctorId: number): Promise<void> => {
    if (!selectedDate) {
      toast.error('Please select a date');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await axios.get<AvailableSlot[]>(`/doctors/${doctorId}/availability?date=${selectedDate}`);
      setAvailableSlots(response.data);
      const doctor = doctors.find(d => d.id === doctorId);
      setSelectedDoctor(doctor || null);
      
      if (response.data.length === 0) {
        toast.info('No available slots for this date');
      }
    } catch (error: any) {
      setError(error.response?.data?.detail || 'Failed to fetch available slots');
      toast.error('Failed to load availability');
    } finally {
      setLoading(false);
    }
  };

  const bookAppointment = async (slot: AvailableSlot): Promise<void> => {
    if (!selectedDoctor) return;
    
    setBookingLoading(true);
    try {
      await axios.post('/appointments', {
        doctor_id: selectedDoctor.id,
        start_time: slot.start_time,
        end_time: slot.end_time,
        notes: 'Booked through online portal'
      });
      toast.success('Appointment booked successfully!');
      
      // Refresh available slots
      await fetchAvailableSlots(selectedDoctor.id);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to book appointment');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'Enter') {
      searchDoctors();
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
          <Stethoscope className="h-8 w-8 text-blue-600" />
          Find a Doctor
        </h1>
        <p className="text-gray-600 mt-2">Search by specialty and book appointments with available doctors</p>
      </div>

      {/* Search Section */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">Search by Specialty</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g., Cardiology, Dermatology, Orthopedics"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1 input-field"
              />
              <button
                onClick={searchDoctors}
                disabled={loading}
                className="btn-primary px-6 whitespace-nowrap disabled:opacity-50"
              >
                <Search className="h-4 w-4 inline mr-2" />
                Search
              </button>
            </div>
          </div>
          <div className="md:w-48">
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Date</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              min={format(new Date(), 'yyyy-MM-dd')}
              className="input-field"
            />
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Doctors List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {doctors.map((doctor) => (
          <div key={doctor.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow">
            <div className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <User className="h-5 w-5 text-gray-400" />
                    <h3 className="text-xl font-semibold text-gray-800">{doctor.user.full_name}</h3>
                  </div>
                  <div className="flex items-center gap-2 mt-2 text-gray-600">
                    <Stethoscope className="h-4 w-4" />
                    <span className="font-medium">{doctor.specialty}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">License: {doctor.license_number}</p>
                </div>
                <button
                  onClick={() => fetchAvailableSlots(doctor.id)}
                  disabled={loading}
                  className="btn-primary text-sm px-4 py-2 disabled:opacity-50"
                >
                  {loading && selectedDoctor?.id === doctor.id ? 'Loading...' : 'View Slots'}
                </button>
              </div>

              {/* Available Slots */}
              {selectedDoctor?.id === doctor.id && (
                <div className="mt-6 border-t border-gray-200 pt-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Clock className="h-4 w-4 text-blue-600" />
                    <h4 className="font-medium text-gray-700">Available Slots</h4>
                    <span className="text-sm text-gray-500">
                      ({availableSlots.length} slots)
                    </span>
                  </div>
                  
                  {availableSlots.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {availableSlots.map((slot, index) => (
                        <button
                          key={index}
                          onClick={() => bookAppointment(slot)}
                          disabled={bookingLoading}
                          className="p-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {format(new Date(slot.start_time), 'h:mm a')}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No available slots for this date</p>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {doctors.length === 0 && !loading && (
        <div className="text-center py-12 bg-white rounded-xl shadow-md">
          <p className="text-gray-500">No doctors found. Try a different search term.</p>
        </div>
      )}
    </div>
  );
};

export default DoctorSearch;