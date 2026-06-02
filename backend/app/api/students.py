from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.session import get_db
from app.auth.dependencies import get_current_user
from app.schemas.student import StudentCreate, StudentUpdate, StudentResponse
from app.services import student_service
from app.models.user import User
from typing import List

router = APIRouter(prefix="/students", tags=["Students"])


@router.post("/", response_model=StudentResponse, status_code=201)
async def create_student(student_data: StudentCreate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await student_service.create_student(db, student_data)


@router.get("/", response_model=List[StudentResponse])
async def get_students(skip: int = 0, limit: int = 10, department: str = None, search: str = None, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await student_service.get_all_students(db, skip, limit, department, search)


@router.get("/stats")
async def get_stats(db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await student_service.get_student_stats(db)


@router.get("/{student_id}", response_model=StudentResponse)
async def get_student(student_id: int, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await student_service.get_student_by_id(db, student_id)


@router.put("/{student_id}", response_model=StudentResponse)
async def update_student(student_id: int, student_data: StudentUpdate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await student_service.update_student(db, student_id, student_data)


@router.delete("/{student_id}")
async def delete_student(student_id: int, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await student_service.delete_student(db, student_id)


@router.post("/generate-narrative")
async def generate_narrative(payload: dict, current_user: User = Depends(get_current_user)):
    prompt = payload.get("prompt")
    if not prompt:
        raise HTTPException(status_code=400, detail="Prompt is required")
        
    from app.services.groq_service import call_groq_api
    try:
        narrative = await call_groq_api(prompt)
        return {"narrative": narrative}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Groq narrative generation failed: {str(e)}")
