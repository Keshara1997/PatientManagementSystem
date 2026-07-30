from pydantic import BaseModel, EmailStr, validator, Field, field_validator
from datetime import datetime
from typing import Optional, List
from enum import Enum

class UserRole(str, Enum):
    PATIENT = "patient"
    DOCTOR = "doctor"

class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    role: UserRole

class UserCreate(UserBase):
    password: str = Field(..., min_length=6)

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(UserBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class PatientCreate(BaseModel):
    date_of_birth: Optional[datetime] = None
    phone: Optional[str] = None

class PatientResponse(BaseModel):
    id: int
    user_id: int
    date_of_birth: Optional[datetime]
    phone: Optional[str]
    user: UserResponse
    
    class Config:
        from_attributes = True

class DoctorCreate(BaseModel):
    specialty: str
    license_number: str

class DoctorResponse(BaseModel):
    id: int
    user_id: int
    specialty: str
    license_number: str
    user: UserResponse
    
    class Config:
        from_attributes = True

class AppointmentStatus(str, Enum):
    BOOKED = "booked"
    CANCELLED = "cancelled"
    COMPLETED = "completed"

class AppointmentBase(BaseModel):
    doctor_id: int
    start_time: datetime
    end_time: datetime
    notes: Optional[str] = None
    
    @field_validator('start_time')
    def validate_start_time(cls, v):
        if v < datetime.now():
            raise ValueError("Cannot book appointments in the past")
        return v
    
    @field_validator('end_time')
    def validate_end_time(cls, v, info):
        if 'start_time' in info.data and v <= info.data['start_time']:
            raise ValueError("End time must be after start time")
        # Check if duration is multiple of 15 minutes
        duration_minutes = (v - info.data['start_time']).total_seconds() / 60
        if duration_minutes % 15 != 0:
            raise ValueError("Appointment duration must be in 15-minute increments")
        return v

class AppointmentCreate(AppointmentBase):
    pass

class AppointmentResponse(AppointmentBase):
    id: int
    patient_id: int
    status: AppointmentStatus
    created_at: datetime
    updated_at: datetime
    doctor: DoctorResponse
    patient: PatientResponse
    
    class Config:
        from_attributes = True

class AvailabilitySlotCreate(BaseModel):
    day_of_week: int = Field(..., ge=0, le=6)
    start_time: str
    end_time: str
    slot_duration_minutes: int = 30
    
    @field_validator('start_time', 'end_time')
    def validate_time_format(cls, v):
        try:
            datetime.strptime(v, "%H:%M")
        except ValueError:
            raise ValueError("Time must be in HH:MM format")
        return v

class AvailabilitySlotResponse(AvailabilitySlotCreate):
    id: int
    doctor_id: int
    
    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse