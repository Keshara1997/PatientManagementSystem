from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User, Patient
from ..schemas import PatientResponse, PatientCreate
from ..auth import get_current_user, get_current_patient

router = APIRouter(prefix="/patients", tags=["patients"])

@router.get("/me", response_model=PatientResponse)
async def get_my_profile(
    current_user: User = Depends(get_current_patient),
    db: Session = Depends(get_db)
):
    patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient profile not found"
        )
    return patient

@router.put("/me", response_model=PatientResponse)
async def update_my_profile(
    patient_data: PatientCreate,
    current_user: User = Depends(get_current_patient),
    db: Session = Depends(get_db)
):
    patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient profile not found"
        )
    
    if patient_data.date_of_birth is not None:
        patient.date_of_birth = patient_data.date_of_birth
    if patient_data.phone is not None:
        patient.phone = patient_data.phone
    
    db.commit()
    db.refresh(patient)
    return patient