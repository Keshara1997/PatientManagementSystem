// User Types
export enum UserRole {
  PATIENT = 'patient',
  DOCTOR = 'doctor'
}

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  created_at: string;
}

export interface UserLogin {
  email: string;
  password: string;
}

export interface UserRegister {
  email: string;
  password: string;
  full_name: string;
  role: UserRole;
}

// Patient Types
export interface Patient {
  id: number;
  user_id: number;
  date_of_birth?: string;
  phone?: string;
  user: User;
}

export interface PatientCreate {
  date_of_birth?: string;
  phone?: string;
}

// Doctor Types
export interface Doctor {
  id: number;
  user_id: number;
  specialty: string;
  license_number: string;
  user: User;
}

export interface DoctorCreate {
  specialty: string;
  license_number: string;
}

// Appointment Types
export enum AppointmentStatus {
  BOOKED = 'booked',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed'
}

export interface Appointment {
  id: number;
  patient_id: number;
  doctor_id: number;
  start_time: string;
  end_time: string;
  status: AppointmentStatus;
  notes?: string;
  created_at: string;
  updated_at: string;
  doctor: Doctor;
  patient: Patient;
}

export interface AppointmentCreate {
  doctor_id: number;
  start_time: string;
  end_time: string;
  notes?: string;
}

// Availability Types
export interface AvailabilitySlot {
  id: number;
  doctor_id: number;
  day_of_week: number;
  start_time: string;
  end_time: string;
  slot_duration_minutes: number;
}

export interface AvailabilitySlotCreate {
  day_of_week: number;
  start_time: string;
  end_time: string;
  slot_duration_minutes: number;
}

export interface AvailableSlot {
  start_time: string;
  end_time: string;
  available: boolean;
  duration_minutes: number;
}

// API Response Types
export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface ApiError {
  detail: string;
}

// Context Types
export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (userData: UserRegister) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  loading: boolean;
  isAuthenticated: boolean;
  isPatient: boolean;
  isDoctor: boolean;
}

// Component Props Types
export interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: UserRole;
}

export interface NavbarProps {
  user?: User | null;
  onLogout?: () => void;
}

export interface AppointmentCardProps {
  appointment: Appointment;
  onCancel?: (id: number) => void;
  showCancel?: boolean;
}

export interface DoctorCardProps {
  doctor: Doctor;
  onSelect?: (doctor: Doctor) => void;
  selectedDate?: string;
  onViewSlots?: (doctorId: number) => void;
}

export interface SlotPickerProps {
  slots: AvailableSlot[];
  onSelectSlot: (slot: AvailableSlot) => void;
  selectedSlot?: AvailableSlot | null;
  loading?: boolean;
}

// Hook Return Types
export interface UseAppointmentsReturn {
  appointments: Appointment[];
  loading: boolean;
  error: string | null;
  fetchAppointments: () => Promise<void>;
  cancelAppointment: (id: number) => Promise<{ success: boolean; error?: string }>;
  bookAppointment: (data: AppointmentCreate) => Promise<{ success: boolean; data?: Appointment; error?: string }>;
}

export interface UseAuthReturn extends AuthContextType {}