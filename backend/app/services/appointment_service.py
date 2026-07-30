from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from datetime import datetime, timedelta
from typing import List, Optional
from fastapi import HTTPException, status
from ..models import Appointment, Doctor, Patient, AppointmentStatus, AvailabilitySlot
from ..schemas import AppointmentCreate

class AppointmentService:
    @staticmethod
    def check_double_booking(db: Session, doctor_id: int, start_time: datetime, end_time: datetime, 
                            exclude_appointment_id: Optional[int] = None) -> bool:
        """Check if a doctor has conflicting appointments"""
        query = db.query(Appointment).filter(
            Appointment.doctor_id == doctor_id,
            Appointment.status == AppointmentStatus.BOOKED,
            or_(
                and_(
                    Appointment.start_time < end_time,
                    Appointment.end_time > start_time
                )
            )
        )
        
        if exclude_appointment_id:
            query = query.filter(Appointment.id != exclude_appointment_id)
        
        return query.count() > 0
    
    @staticmethod
    def check_availability(db: Session, doctor_id: int, start_time: datetime, end_time: datetime) -> bool:
        """Check if the time slot falls within doctor's availability schedule"""
        # Get the day of week (0=Monday, 6=Sunday)
        day_of_week = start_time.weekday()
        time_str = start_time.strftime("%H:%M")
        
        # Check if there's an availability slot for this day and time
        availability = db.query(AvailabilitySlot).filter(
            AvailabilitySlot.doctor_id == doctor_id,
            AvailabilitySlot.day_of_week == day_of_week,
            AvailabilitySlot.start_time <= time_str,
            AvailabilitySlot.end_time >= time_str
        ).first()
        
        return availability is not None
    
    @staticmethod
    def create_appointment(db: Session, patient_id: int, appointment_data: AppointmentCreate) -> Appointment:
        """Create a new appointment with double-booking protection"""
        # Check if doctor exists
        doctor = db.query(Doctor).filter(Doctor.id == appointment_data.doctor_id).first()
        if not doctor:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Doctor not found"
            )
        
        # Check for double booking
        if AppointmentService.check_double_booking(
            db, 
            appointment_data.doctor_id,
            appointment_data.start_time,
            appointment_data.end_time
        ):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Slot already booked"
            )
        
        # Check if the time slot is within the doctor's availability
        if not AppointmentService.check_availability(
            db, 
            appointment_data.doctor_id,
            appointment_data.start_time,
            appointment_data.end_time
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Doctor is not available at this time"
            )
        
        # Create appointment
        appointment = Appointment(
            patient_id=patient_id,
            doctor_id=appointment_data.doctor_id,
            start_time=appointment_data.start_time,
            end_time=appointment_data.end_time,
            notes=appointment_data.notes
        )
        
        db.add(appointment)
        db.commit()
        db.refresh(appointment)
        return appointment
    
    @staticmethod
    def cancel_appointment(db: Session, appointment_id: int, user_id: int, role: str) -> Appointment:
        """Cancel an appointment with authorization check"""
        appointment = db.query(Appointment).filter(Appointment.id == appointment_id).first()
        if not appointment:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Appointment not found"
            )
        
        # Check if appointment is already cancelled or completed
        if appointment.status == AppointmentStatus.CANCELLED:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Appointment is already cancelled"
            )
        
        if appointment.status == AppointmentStatus.COMPLETED:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot cancel a completed appointment"
            )
        
        # Authorization: Patients can cancel their own, Doctors can cancel appointments with them
        if role == "patient":
            if appointment.patient_id != user_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="You can only cancel your own appointments"
                )
        elif role == "doctor":
            if appointment.doctor_id != user_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="You can only cancel appointments with you"
                )
        else:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Invalid role for cancellation"
            )
        
        # Check if appointment is in the past
        if appointment.start_time < datetime.now():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot cancel past appointments"
            )
        
        appointment.status = AppointmentStatus.CANCELLED
        appointment.updated_at = datetime.now()
        db.commit()
        db.refresh(appointment)
        return appointment
    
    @staticmethod
    def get_patient_appointments(db: Session, patient_id: int) -> List[Appointment]:
        """Get all appointments for a patient"""
        return db.query(Appointment).filter(
            Appointment.patient_id == patient_id
        ).order_by(Appointment.start_time.desc()).all()
    
    @staticmethod
    def get_doctor_appointments(db: Session, doctor_id: int, start_date: Optional[datetime] = None,
                               end_date: Optional[datetime] = None) -> List[Appointment]:
        """Get appointments for a doctor within a date range"""
        query = db.query(Appointment).filter(Appointment.doctor_id == doctor_id)
        
        if start_date:
            query = query.filter(Appointment.start_time >= start_date)
        if end_date:
            query = query.filter(Appointment.end_time <= end_date)
        
        return query.order_by(Appointment.start_time.asc()).all()
    
    @staticmethod
    def get_available_slots(db: Session, doctor_id: int, date: datetime) -> List[dict]:
        """Get available time slots for a doctor on a specific date"""
        # This implementation would combine availability_slots with existing appointments
        day_of_week = date.weekday()
        
        # Get doctor's availability for this day
        availability_slots = db.query(AvailabilitySlot).filter(
            AvailabilitySlot.doctor_id == doctor_id,
            AvailabilitySlot.day_of_week == day_of_week
        ).all()
        
        if not availability_slots:
            return []
        
        # Get existing appointments for this day
        start_of_day = date.replace(hour=0, minute=0, second=0, microsecond=0)
        end_of_day = date.replace(hour=23, minute=59, second=59, microsecond=999999)
        
        existing_appointments = db.query(Appointment).filter(
            Appointment.doctor_id == doctor_id,
            Appointment.start_time >= start_of_day,
            Appointment.end_time <= end_of_day,
            Appointment.status != AppointmentStatus.CANCELLED
        ).all()
        
        # Calculate available slots
        available_slots = []
        
        for availability in availability_slots:
            start_time = datetime.strptime(availability.start_time, "%H:%M")
            end_time = datetime.strptime(availability.end_time, "%H:%M")
            
            current_time = start_time
            while current_time + timedelta(minutes=availability.slot_duration_minutes) <= end_time:
                slot_start = date.replace(
                    hour=current_time.hour,
                    minute=current_time.minute,
                    second=0,
                    microsecond=0
                )
                slot_end = slot_start + timedelta(minutes=availability.slot_duration_minutes)
                
                # Check if slot overlaps with any existing appointment
                is_available = True
                for appointment in existing_appointments:
                    if (slot_start < appointment.end_time and slot_end > appointment.start_time):
                        is_available = False
                        break
                
                if is_available:
                    available_slots.append({
                        "start_time": slot_start,
                        "end_time": slot_end,
                        "available": True
                    })
                
                current_time += timedelta(minutes=availability.slot_duration_minutes)
        
        return available_slots