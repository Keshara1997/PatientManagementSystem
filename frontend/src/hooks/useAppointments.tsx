import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Appointment, AppointmentCreate, UseAppointmentsReturn } from '../types';

export const useAppointments = (): UseAppointmentsReturn => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAppointments = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get<Appointment[]>('/appointments/my');
      setAppointments(response.data);
    } catch (error: any) {
      const errorMsg = error.response?.data?.detail || 'Failed to fetch appointments';
      setError(errorMsg);
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  }, []);

  const cancelAppointment = useCallback(async (appointmentId: number): Promise<{ success: boolean; error?: string }> => {
    try {
      await axios.put(`/appointments/${appointmentId}/cancel`);
      toast.success('Appointment cancelled successfully');
      await fetchAppointments(); // Refresh list
      return { success: true };
    } catch (error: any) {
      const errorMsg = error.response?.data?.detail || 'Failed to cancel appointment';
      toast.error(errorMsg);
      return { success: false, error: errorMsg };
    }
  }, [fetchAppointments]);

  const bookAppointment = useCallback(async (data: AppointmentCreate): Promise<{ 
    success: boolean; 
    data?: Appointment; 
    error?: string 
  }> => {
    try {
      const response = await axios.post<Appointment>('/appointments', data);
      toast.success('Appointment booked successfully');
      await fetchAppointments(); // Refresh list
      return { success: true, data: response.data };
    } catch (error: any) {
      const errorMsg = error.response?.data?.detail || 'Failed to book appointment';
      toast.error(errorMsg);
      return { success: false, error: errorMsg };
    }
  }, [fetchAppointments]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  return {
    appointments,
    loading,
    error,
    fetchAppointments,
    cancelAppointment,
    bookAppointment
  };
};