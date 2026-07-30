import pytest
from datetime import datetime, timedelta
from fastapi.testclient import TestClient
from app.main import app

class TestAppointments:
    
    def test_create_appointment(self, client, test_patient, test_doctor):
        """Test creating a valid appointment"""
        doctor_id = test_doctor["doctor"]["id"]
        
        # Create appointment for tomorrow at 10:00 AM
        start_time = datetime.now() + timedelta(days=1)
        start_time = start_time.replace(hour=10, minute=0, second=0, microsecond=0)
        end_time = start_time + timedelta(minutes=30)
        
        response = client.post(
            "/appointments",
            json={
                "doctor_id": doctor_id,
                "start_time": start_time.isoformat(),
                "end_time": end_time.isoformat(),
                "notes": "Test appointment"
            },
            headers=test_patient["headers"]
        )
        
        assert response.status_code == 201
        data = response.json()
        assert data["doctor_id"] == doctor_id
        assert data["status"] == "booked"
        assert data["patient_id"] == test_patient["patient"]["id"]
    
    def test_double_booking_prevention(self, client, test_patient, test_doctor):
        """Test that double-booking is prevented"""
        doctor_id = test_doctor["doctor"]["id"]
        
        # Create first appointment
        start_time = datetime.now() + timedelta(days=1)
        start_time = start_time.replace(hour=11, minute=0, second=0, microsecond=0)
        end_time = start_time + timedelta(minutes=30)
        
        response1 = client.post(
            "/appointments",
            json={
                "doctor_id": doctor_id,
                "start_time": start_time.isoformat(),
                "end_time": end_time.isoformat(),
                "notes": "First appointment"
            },
            headers=test_patient["headers"]
        )
        assert response1.status_code == 201
        
        # Try to book the same slot
        response2 = client.post(
            "/appointments",
            json={
                "doctor_id": doctor_id,
                "start_time": start_time.isoformat(),
                "end_time": end_time.isoformat(),
                "notes": "Double booking attempt"
            },
            headers=test_patient["headers"]
        )
        
        assert response2.status_code == 409
        assert "already booked" in response2.json()["detail"].lower()
    
    def test_cancel_appointment(self, client, test_patient, test_doctor):
        """Test cancelling an appointment"""
        doctor_id = test_doctor["doctor"]["id"]
        
        # Create appointment
        start_time = datetime.now() + timedelta(days=2)
        start_time = start_time.replace(hour=14, minute=0, second=0, microsecond=0)
        end_time = start_time + timedelta(minutes=30)
        
        response = client.post(
            "/appointments",
            json={
                "doctor_id": doctor_id,
                "start_time": start_time.isoformat(),
                "end_time": end_time.isoformat(),
                "notes": "To be cancelled"
            },
            headers=test_patient["headers"]
        )
        assert response.status_code == 201
        
        appointment_id = response.json()["id"]
        
        # Cancel the appointment
        cancel_response = client.put(
            f"/appointments/{appointment_id}/cancel",
            headers=test_patient["headers"]
        )
        
        assert cancel_response.status_code == 200
        assert cancel_response.json()["status"] == "cancelled"
        
        # Try to cancel again
        cancel_response2 = client.put(
            f"/appointments/{appointment_id}/cancel",
            headers=test_patient["headers"]
        )
        
        assert cancel_response2.status_code == 400
        assert "already cancelled" in cancel_response2.json()["detail"].lower()
    
    def test_cancel_others_appointment(self, client, test_patient, test_doctor):
        """Test that a patient cannot cancel another patient's appointment"""
        # Create a second patient
        client.post("/auth/register", json={
            "email": "patient2@test.com",
            "password": "test123",
            "full_name": "Test Patient 2",
            "role": "patient"
        })
        
        login_response = client.post("/auth/login", json={
            "email": "patient2@test.com",
            "password": "test123"
        })
        patient2_headers = {"Authorization": f"Bearer {login_response.json()['access_token']}"}
        
        # Create appointment with first patient
        doctor_id = test_doctor["doctor"]["id"]
        start_time = datetime.now() + timedelta(days=3)
        start_time = start_time.replace(hour=15, minute=0, second=0, microsecond=0)
        end_time = start_time + timedelta(minutes=30)
        
        response = client.post(
            "/appointments",
            json={
                "doctor_id": doctor_id,
                "start_time": start_time.isoformat(),
                "end_time": end_time.isoformat(),
                "notes": "Patient 1 appointment"
            },
            headers=test_patient["headers"]
        )
        assert response.status_code == 201
        
        appointment_id = response.json()["id"]
        
        # Try to cancel with second patient
        cancel_response = client.put(
            f"/appointments/{appointment_id}/cancel",
            headers=patient2_headers
        )
        
        assert cancel_response.status_code == 403
        assert "only cancel your own" in cancel_response.json()["detail"].lower()
    
    def test_get_my_appointments(self, client, test_patient, test_doctor):
        """Test retrieving a patient's appointments"""
        # Create a couple of appointments
        doctor_id = test_doctor["doctor"]["id"]
        
        for hour in [9, 10]:
            start_time = datetime.now() + timedelta(days=1)
            start_time = start_time.replace(hour=hour, minute=0, second=0, microsecond=0)
            end_time = start_time + timedelta(minutes=30)
            
            response = client.post(
                "/appointments",
                json={
                    "doctor_id": doctor_id,
                    "start_time": start_time.isoformat(),
                    "end_time": end_time.isoformat(),
                    "notes": f"Appointment at {hour}"
                },
                headers=test_patient["headers"]
            )
            assert response.status_code == 201
        
        # Get appointments
        get_response = client.get("/appointments/my", headers=test_patient["headers"])
        assert get_response.status_code == 200
        
        appointments = get_response.json()
        assert len(appointments) >= 2
        assert all(apt["patient_id"] == test_patient["patient"]["id"] for apt in appointments)
    
    def test_past_appointment_booking(self, client, test_patient, test_doctor):
        """Test that booking appointments in the past is prevented"""
        doctor_id = test_doctor["doctor"]["id"]
        
        # Try to book a past time
        start_time = datetime.now() - timedelta(hours=1)
        end_time = start_time + timedelta(minutes=30)
        
        response = client.post(
            "/appointments",
            json={
                "doctor_id": doctor_id,
                "start_time": start_time.isoformat(),
                "end_time": end_time.isoformat(),
                "notes": "Past appointment"
            },
            headers=test_patient["headers"]
        )
        
        assert response.status_code == 400
        assert "past" in response.json()["detail"].lower()
    
    def test_doctor_schedule_view(self, client, test_patient, test_doctor):
        """Test that doctors can view their schedule"""
        doctor_id = test_doctor["doctor"]["id"]
        
        # Create appointment for tomorrow
        start_time = datetime.now() + timedelta(days=1)
        start_time = start_time.replace(hour=10, minute=0, second=0, microsecond=0)
        end_time = start_time + timedelta(minutes=30)
        
        client.post(
            "/appointments",
            json={
                "doctor_id": doctor_id,
                "start_time": start_time.isoformat(),
                "end_time": end_time.isoformat(),
                "notes": "Doctor view test"
            },
            headers=test_patient["headers"]
        )
        
        # Doctor views schedule
        date_str = start_time.strftime("%Y-%m-%d")
        response = client.get(
            f"/appointments/doctor/{doctor_id}/schedule?date={date_str}",
            headers=test_doctor["headers"]
        )
        
        assert response.status_code == 200
        appointments = response.json()
        assert len(appointments) >= 1
        assert appointments[0]["doctor_id"] == doctor_id