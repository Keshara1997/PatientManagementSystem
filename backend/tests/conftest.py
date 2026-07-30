import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from datetime import datetime, timedelta
import os

from app.main import app
from app.database import Base, get_db
from app.models import User, Patient, Doctor, Appointment, AppointmentStatus

# Test database URL - using SQLite for tests
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

@pytest.fixture(scope="function")
def db_session():
    """Create a fresh database for each test function"""
    Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()
    yield session
    session.rollback()
    session.close()
    Base.metadata.drop_all(bind=engine)

@pytest.fixture(scope="function")
def client(db_session):
    """Create a test client with a fresh database"""
    def override_db():
        try:
            yield db_session
        finally:
            pass
    
    app.dependency_overrides[get_db] = override_db
    return TestClient(app)

@pytest.fixture(scope="function")
def test_patient(client, db_session):
    """Create a test patient user"""
    # Register patient
    response = client.post("/auth/register", json={
        "email": "patient@test.com",
        "password": "test123",
        "full_name": "Test Patient",
        "role": "patient"
    })
    assert response.status_code == 201
    
    # Login to get token
    login_response = client.post("/auth/login", json={
        "email": "patient@test.com",
        "password": "test123"
    })
    assert login_response.status_code == 200
    
    token = login_response.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # Get patient profile
    patient_response = client.get("/patients/me", headers=headers)
    assert patient_response.status_code == 200
    
    return {
        "user": login_response.json()["user"],
        "patient": patient_response.json(),
        "headers": headers
    }

@pytest.fixture(scope="function")
def test_doctor(client, db_session):
    """Create a test doctor user"""
    # Register doctor
    response = client.post("/auth/register", json={
        "email": "doctor@test.com",
        "password": "test123",
        "full_name": "Test Doctor",
        "role": "doctor"
    })
    assert response.status_code == 201
    
    # Login to get token
    login_response = client.post("/auth/login", json={
        "email": "doctor@test.com",
        "password": "test123"
    })
    assert login_response.status_code == 200
    
    token = login_response.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # Get doctor profile
    doctor_response = client.get("/doctors", headers=headers)
    assert doctor_response.status_code == 200
    
    doctor_data = doctor_response.json()[0]
    
    return {
        "user": login_response.json()["user"],
        "doctor": doctor_data,
        "headers": headers
    }