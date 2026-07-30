#!/usr/bin/env python
"""
Seed the database with initial data for testing
"""
import sys
from pathlib import Path
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import create_engine
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Add the project root to the path
project_root = Path(__file__).parent.parent
sys.path.insert(0, str(project_root))

from app.database import SessionLocal, engine
from app.models import User, Patient, Doctor, AvailabilitySlot, Appointment, AppointmentStatus, UserRole
from app.auth import get_password_hash

def seed_database():
    """Seed the database with initial test data"""
    db = SessionLocal()
    
    try:
        # Create test users
        print("Creating test users...")
        
        # Patient user
        patient_user = User(
            email="patient@test.com",
            hashed_password=get_password_hash("test123"),
            full_name="Test Patient",
            role=UserRole.PATIENT,
            created_at=datetime.now()
        )
        db.add(patient_user)
        db.flush()
        
        # Patient profile
        patient = Patient(
            user_id=patient_user.id,
            date_of_birth=datetime(1990, 1, 1),
            phone="+1234567890"
        )
        db.add(patient)
        db.flush()
        
        # Doctor user
        doctor_user = User(
            email="doctor@test.com",
            hashed_password=get_password_hash("test123"),
            full_name="Dr. John Smith",
            role=UserRole.DOCTOR,
            created_at=datetime.now()
        )
        db.add(doctor_user)
        db.flush()
        
        # Doctor profile
        doctor = Doctor(
            user_id=doctor_user.id,
            specialty="Cardiology",
            license_number="LIC-00001"
        )
        db.add(doctor)
        db.flush()
        
        # Second doctor
        doctor_user2 = User(
            email="doctor2@test.com",
            hashed_password=get_password_hash("test123"),
            full_name="Dr. Sarah Johnson",
            role=UserRole.DOCTOR,
            created_at=datetime.now()
        )
        db.add(doctor_user2)
        db.flush()
        
        doctor2 = Doctor(
            user_id=doctor_user2.id,
            specialty="Dermatology",
            license_number="LIC-00002"
        )
        db.add(doctor2)
        db.flush()
        
        # Create availability slots for doctors
        print("Creating availability slots...")
        
        # Doctor 1 availability (Monday-Friday, 9-5)
        for day in range(5):  # Monday to Friday
            slot = AvailabilitySlot(
                doctor_id=doctor.id,
                day_of_week=day,
                start_time="09:00",
                end_time="17:00",
                slot_duration_minutes=30
            )
            db.add(slot)
        
        # Doctor 2 availability (Tuesday-Thursday, 10-6)
        for day in range(1, 4):  # Tuesday to Thursday
            slot = AvailabilitySlot(
                doctor_id=doctor2.id,
                day_of_week=day,
                start_time="10:00",
                end_time="18:00",
                slot_duration_minutes=30
            )
            db.add(slot)
        
        # Create some appointments
        print("Creating test appointments...")
        
        # Future appointment (next week, Monday at 10:00)
        future_date = datetime.now() + timedelta(days=7)
        future_date = future_date.replace(hour=10, minute=0, second=0, microsecond=0)
        
        appointment1 = Appointment(
            patient_id=patient.id,
            doctor_id=doctor.id,
            start_time=future_date,
            end_time=future_date + timedelta(minutes=30),
            status=AppointmentStatus.BOOKED,
            notes="First consultation",
            created_at=datetime.now(),
            updated_at=datetime.now()
        )
        db.add(appointment1)
        
        # Another future appointment (next week, Tuesday at 14:30)
        future_date2 = datetime.now() + timedelta(days=8)
        future_date2 = future_date2.replace(hour=14, minute=30, second=0, microsecond=0)
        
        appointment2 = Appointment(
            patient_id=patient.id,
            doctor_id=doctor.id,
            start_time=future_date2,
            end_time=future_date2 + timedelta(minutes=30),
            status=AppointmentStatus.BOOKED,
            notes="Follow-up appointment",
            created_at=datetime.now(),
            updated_at=datetime.now()
        )
        db.add(appointment2)
        
        # Past appointment (completed)
        past_date = datetime.now() - timedelta(days=2)
        past_date = past_date.replace(hour=11, minute=0, second=0, microsecond=0)
        
        appointment3 = Appointment(
            patient_id=patient.id,
            doctor_id=doctor.id,
            start_time=past_date,
            end_time=past_date + timedelta(minutes=30),
            status=AppointmentStatus.COMPLETED,
            notes="Completed appointment",
            created_at=datetime.now() - timedelta(days=2),
            updated_at=datetime.now() - timedelta(days=1)
        )
        db.add(appointment3)
        
        db.commit()
        print("✅ Database seeded successfully!")
        print(f"Created:")
        print(f"  - Users: {db.query(User).count()}")
        print(f"  - Patients: {db.query(Patient).count()}")
        print(f"  - Doctors: {db.query(Doctor).count()}")
        print(f"  - Availability Slots: {db.query(AvailabilitySlot).count()}")
        print(f"  - Appointments: {db.query(Appointment).count()}")
        
    except Exception as e:
        print(f"❌ Error seeding database: {e}")
        db.rollback()
        sys.exit(1)
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()