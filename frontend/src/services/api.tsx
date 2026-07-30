import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { 
  User, 
  UserLogin, 
  UserRegister, 
  AuthResponse, 
  Doctor, 
  Appointment, 
  AppointmentCreate,
  AvailabilitySlot,
  AvailabilitySlotCreate,
  AvailableSlot
} from '../types';

// Create axios instance with base URL
const api: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if it exists
api.interceptors.request.use(
  (config: AxiosRequestConfig): AxiosRequestConfig => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: any): Promise<any> => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response: AxiosResponse): AxiosResponse => response,
  (error: any): Promise<any> => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth Service
export const authService = {
  register: (userData: UserRegister): Promise<AxiosResponse<void>> => 
    api.post('/auth/register', userData),
  login: (credentials: UserLogin): Promise<AxiosResponse<AuthResponse>> => 
    api.post('/auth/login', credentials),
};

// Patient Service
export const patientService = {
  getProfile: (): Promise<AxiosResponse<Patient>> => 
    api.get('/patients/me'),
  updateProfile: (data: Partial<Patient>): Promise<AxiosResponse<Patient>> => 
    api.put('/patients/me', data),
};

// Doctor Service
export const doctorService = {
  list: (specialty?: string): Promise<AxiosResponse<Doctor[]>> => 
    api.get('/doctors', { params: { specialty } }),
  get: (id: number): Promise<AxiosResponse<Doctor>> => 
    api.get(`/doctors/${id}`),
  getAvailability: (doctorId: number, date: string): Promise<AxiosResponse<AvailableSlot[]>> => 
    api.get(`/doctors/${doctorId}/availability`, { params: { date } }),
};

// Appointment Service
export const appointmentService = {
  create: (data: AppointmentCreate): Promise<AxiosResponse<Appointment>> => 
    api.post('/appointments', data),
  getMyAppointments: (): Promise<AxiosResponse<Appointment[]>> => 
    api.get('/appointments/my'),
  cancel: (id: number): Promise<AxiosResponse<Appointment>> => 
    api.put(`/appointments/${id}/cancel`),
  getDoctorSchedule: (doctorId: number, date: string): Promise<AxiosResponse<Appointment[]>> => 
    api.get(`/appointments/doctor/${doctorId}/schedule`, { params: { date } }),
};

// Availability Service
export const availabilityService = {
  create: (data: AvailabilitySlotCreate): Promise<AxiosResponse<AvailabilitySlot>> => 
    api.post('/availability/slots', data),
  update: (id: number, data: AvailabilitySlotCreate): Promise<AxiosResponse<AvailabilitySlot>> => 
    api.put(`/availability/slots/${id}`, data),
  delete: (id: number): Promise<AxiosResponse<void>> => 
    api.delete(`/availability/slots/${id}`),
  getMySlots: (): Promise<AxiosResponse<AvailabilitySlot[]>> => 
    api.get('/availability/my-slots'),
  getDoctorSlots: (doctorId: number, date: string): Promise<AxiosResponse<AvailableSlot[]>> => 
    api.get(`/availability/doctors/${doctorId}`, { params: { date } }),
};

export default api;