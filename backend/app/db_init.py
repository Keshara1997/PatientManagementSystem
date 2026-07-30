from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv
from .models import Base, User, Patient, Doctor, Appointment, AvailabilitySlot, UserRole, AppointmentStatus
from .auth import get_password_hash

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/clinic_db")

def init_database():
    """Initialize database with tables and sample data"""
    print("=" * 60)
    print("🚀 Starting Database Initialization...")
    print("=" * 60)
    
    # Create engine
    engine = create_engine(DATABASE_URL)
    
    # Create tables
    print("📦 Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("✅ Tables created successfully!")
    
    # Create session
    Session = sessionmaker(bind=engine)
    session = Session()
    
    try:
        # Check if data already exists
        existing_users = session.query(User).count()
        if existing_users > 0:
            print(f"ℹ️  Database already has {existing_users} users. Skipping seed data.")
            print("=" * 60)
            return
        
        print("🌱 Seeding sample data...")
        
        # Create sample patients
        patients_data = [
            {
                "email": "john.doe@example.com",
                "password": "password123",
                "full_name": "John Doe",
                "role": UserRole.PATIENT,
                "date_of_birth": datetime(1990, 5, 15),
                "phone": "+1234567890"
            },
            {
                "email": "jane.smith@example.com",
                "password": "password123",
                "full_name": "Jane Smith",
                "role": UserRole.PATIENT,
                "date_of_birth": datetime(1985, 8, 22),
                "phone": "+1234567891"
            },
            {
                "email": "bob.johnson@example.com",
                "password": "password123",
                "full_name": "Bob Johnson",
                "role": UserRole.PATIENT,
                "date_of_birth": datetime(1995, 3, 10),
                "phone": "+1234567892"
            }
        ]
        
        patients = []
        for p_data in patients_data:
            hashed_password = get_password_hash(p_data["password"])
            user = User(
                email=p_data["email"],
                hashed_password=hashed_password,
                full_name=p_data["full_name"],
                role=p_data["role"]
            )
            session.add(user)
            session.flush()
            
            patient = Patient(
                user_id=user.id,
                date_of_birth=p_data["date_of_birth"],
                phone=p_data["phone"]
            )
            session.add(patient)
            session.flush()
            patients.append(patient)
        
        # Create sample doctors
        doctors_data = [
            {
                "email": "dr.smith@clinic.com",
                "password": "doctor123",
                "full_name": "Dr. Sarah Smith",
                "role": UserRole.DOCTOR,
                "specialty": "Cardiology",
                "license_number": "LIC-001"
            },
            {
                "email": "dr.jones@clinic.com",
                "password": "doctor123",
                "full_name": "Dr. Michael Jones",
                "role": UserRole.DOCTOR,
                "specialty": "Dermatology",
                "license_number": "LIC-002"
            },
            {
                "email": "dr.williams@clinic.com",
                "password": "doctor123",
                "full_name": "Dr. Emily Williams",
                "role": UserRole.DOCTOR,
                "specialty": "Orthopedics",
                "license_number": "LIC-003"
            },
            {
                "email": "dr.brown@clinic.com",
                "password": "doctor123",
                "full_name": "Dr. Robert Brown",
                "role": UserRole.DOCTOR,
                "specialty": "Neurology",
                "license_number": "LIC-004"
            }
        ]
        
        doctors = []
        for d_data in doctors_data:
            hashed_password = get_password_hash(d_data["password"])
            user = User(
                email=d_data["email"],
                hashed_password=hashed_password,
                full_name=d_data["full_name"],
                role=d_data["role"]
            )
            session.add(user)
            session.flush()
            
            doctor = Doctor(
                user_id=user.id,
                specialty=d_data["specialty"],
                license_number=d_data["license_number"]
            )
            session.add(doctor)
            session.flush()
            doctors.append(doctor)
        
        # Create availability slots for each doctor
        availability_data = [
            # Dr. Smith - Cardiology
            {"doctor": doctors[0], "day": 0, "start": "09:00", "end": "17:00", "duration": 30},
            {"doctor": doctors[0], "day": 1, "start": "09:00", "end": "17:00", "duration": 30},
            {"doctor": doctors[0], "day": 2, "start": "09:00", "end": "17:00", "duration": 30},
            {"doctor": doctors[0], "day": 3, "start": "09:00", "end": "17:00", "duration": 30},
            {"doctor": doctors[0], "day": 4, "start": "09:00", "end": "15:00", "duration": 30},
            
            # Dr. Jones - Dermatology
            {"doctor": doctors[1], "day": 0, "start": "10:00", "end": "18:00", "duration": 30},
            {"doctor": doctors[1], "day": 1, "start": "10:00", "end": "18:00", "duration": 30},
            {"doctor": doctors[1], "day": 2, "start": "10:00", "end": "18:00", "duration": 30},
            {"doctor": doctors[1], "day": 3, "start": "10:00", "end": "18:00", "duration": 30},
            {"doctor": doctors[1], "day": 4, "start": "10:00", "end": "16:00", "duration": 30},
            
            # Dr. Williams - Orthopedics
            {"doctor": doctors[2], "day": 0, "start": "08:00", "end": "16:00", "duration": 30},
            {"doctor": doctors[2], "day": 1, "start": "08:00", "end": "16:00", "duration": 30},
            {"doctor": doctors[2], "day": 2, "start": "08:00", "end": "16:00", "duration": 30},
            {"doctor": doctors[2], "day": 3, "start": "08:00", "end": "16:00", "duration": 30},
            {"doctor": doctors[2], "day": 4, "start": "08:00", "end": "14:00", "duration": 30},
            
            # Dr. Brown - Neurology
            {"doctor": doctors[3], "day": 0, "start": "09:30", "end": "17:30", "duration": 30},
            {"doctor": doctors[3], "day": 1, "start": "09:30", "end": "17:30", "duration": 30},
            {"doctor": doctors[3], "day": 2, "start": "09:30", "end": "17:30", "duration": 30},
            {"doctor": doctors[3], "day": 3, "start": "09:30", "end": "17:30", "duration": 30},
            {"doctor": doctors[3], "day": 4, "start": "09:30", "end": "15:30", "duration": 30},
        ]
        
        for av_data in availability_data:
            slot = AvailabilitySlot(
                doctor_id=av_data["doctor"].id,
                day_of_week=av_data["day"],
                start_time=av_data["start"],
                end_time=av_data["end"],
                slot_duration_minutes=av_data["duration"]
            )
            session.add(slot)
        
        # Create sample appointments (future dates)
        now = datetime.now()
        
        appointment_data = [
            # Patient John Doe with Dr. Smith
            {"patient": patients[0], "doctor": doctors[0], "days_ahead": 1, "hour": 10, "minute": 0, "duration": 30},
            {"patient": patients[0], "doctor": doctors[0], "days_ahead": 3, "hour": 14, "minute": 30, "duration": 30},
            
            # Patient Jane Smith with Dr. Jones
            {"patient": patients[1], "doctor": doctors[1], "days_ahead": 2, "hour": 11, "minute": 0, "duration": 30},
            {"patient": patients[1], "doctor": doctors[1], "days_ahead": 5, "hour": 15, "minute": 0, "duration": 30},
            
            # Patient Bob Johnson with Dr. Williams
            {"patient": patients[2], "doctor": doctors[2], "days_ahead": 1, "hour": 9, "minute": 0, "duration": 30},
            {"patient": patients[2], "doctor": doctors[2], "days_ahead": 4, "hour": 13, "minute": 0, "duration": 30},
            
            # Cross appointments
            {"patient": patients[0], "doctor": doctors[1], "days_ahead": 2, "hour": 14, "minute": 0, "duration": 30},
            {"patient": patients[1], "doctor": doctors[2], "days_ahead": 3, "hour": 10, "minute": 30, "duration": 30},
            {"patient": patients[2], "doctor": doctors[0], "days_ahead": 2, "hour": 11, "minute": 30, "duration": 30},
            {"patient": patients[0], "doctor": doctors[3], "days_ahead": 7, "hour": 10, "minute": 0, "duration": 30},
            {"patient": patients[1], "doctor": doctors[3], "days_ahead": 8, "hour": 14, "minute": 0, "duration": 30},
        ]
        
        for apt_data in appointment_data:
            appointment_date = now + timedelta(days=apt_data["days_ahead"])
            start_time = appointment_date.replace(
                hour=apt_data["hour"],
                minute=apt_data["minute"],
                second=0,
                microsecond=0
            )
            end_time = start_time + timedelta(minutes=apt_data["duration"])
            
            appointment = Appointment(
                patient_id=apt_data["patient"].id,
                doctor_id=apt_data["doctor"].id,
                start_time=start_time,
                end_time=end_time,
                status=AppointmentStatus.BOOKED,
                notes=f"Sample appointment for {apt_data['patient'].user.full_name} with {apt_data['doctor'].user.full_name}"
            )
            session.add(appointment)
        
        # Create some past appointments (completed)
        past_appointments = [
            {"patient": patients[0], "doctor": doctors[0], "days_ago": 5, "hour": 10, "minute": 0, "duration": 30},
            {"patient": patients[1], "doctor": doctors[1], "days_ago": 7, "hour": 11, "minute": 0, "duration": 30},
            {"patient": patients[2], "doctor": doctors[2], "days_ago": 3, "hour": 14, "minute": 0, "duration": 30},
        ]
        
        for apt_data in past_appointments:
            appointment_date = now - timedelta(days=apt_data["days_ago"])
            start_time = appointment_date.replace(
                hour=apt_data["hour"],
                minute=apt_data["minute"],
                second=0,
                microsecond=0
            )
            end_time = start_time + timedelta(minutes=apt_data["duration"])
            
            appointment = Appointment(
                patient_id=apt_data["patient"].id,
                doctor_id=apt_data["doctor"].id,
                start_time=start_time,
                end_time=end_time,
                status=AppointmentStatus.COMPLETED,
                notes=f"Past appointment for {apt_data['patient'].user.full_name} with {apt_data['doctor'].user.full_name}"
            )
            session.add(appointment)
        
        # Create some cancelled appointments
        cancelled_appointments = [
            {"patient": patients[0], "doctor": doctors[1], "days_ago": 2, "hour": 15, "minute": 0, "duration": 30},
            {"patient": patients[1], "doctor": doctors[0], "days_ago": 4, "hour": 16, "minute": 0, "duration": 30},
        ]
        
        for apt_data in cancelled_appointments:
            appointment_date = now - timedelta(days=apt_data["days_ago"])
            start_time = appointment_date.replace(
                hour=apt_data["hour"],
                minute=apt_data["minute"],
                second=0,
                microsecond=0
            )
            end_time = start_time + timedelta(minutes=apt_data["duration"])
            
            appointment = Appointment(
                patient_id=apt_data["patient"].id,
                doctor_id=apt_data["doctor"].id,
                start_time=start_time,
                end_time=end_time,
                status=AppointmentStatus.CANCELLED,
                notes=f"Cancelled appointment for {apt_data['patient'].user.full_name} with {apt_data['doctor'].user.full_name}"
            )
            session.add(appointment)
        
        # Commit all changes
        session.commit()
        
        print("=" * 60)
        print("✅ Database initialized successfully!")
        print("=" * 60)
        print(f"   👤 {len(patients)} patients created")
        print(f"   👨‍⚕️ {len(doctors)} doctors created")
        print(f"   📅 {len(availability_data)} availability slots created")
        print(f"   📋 {len(appointment_data) + len(past_appointments) + len(cancelled_appointments)} appointments created")
        print("\n📝 Sample login credentials:")
        print("  Patients (password: password123):")
        for p in patients:
            print(f"    - {p.user.email}")
        print("  Doctors (password: doctor123):")
        for d in doctors:
            print(f"    - {d.user.email}")
        print("=" * 60)
        
    except Exception as e:
        session.rollback()
        print(f"❌ Error initializing database: {str(e)}")
        raise
    finally:
        session.close()

if __name__ == "__main__":
    init_database()