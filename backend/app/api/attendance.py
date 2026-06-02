from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.session import get_db
from app.auth.dependencies import get_current_user
from app.schemas.attendance import AttendanceCreate, AttendanceUpdate, AttendanceResponse, AttendanceSummary
from app.services import attendance_service
from app.models.user import User
from typing import List
from datetime import date

router = APIRouter(prefix="/attendance", tags=["Attendance"])


@router.post("/", response_model=AttendanceResponse, status_code=201)
async def mark_attendance(attendance_data: AttendanceCreate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await attendance_service.mark_attendance(db, attendance_data)


@router.get("/", response_model=List[AttendanceResponse])
async def get_attendance(date_filter: date = None, course_id: int = None, skip: int = 0, limit: int = 100, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await attendance_service.get_all_attendance(db, date_filter, course_id, skip, limit)


@router.get("/student/{student_id}", response_model=List[AttendanceResponse])
async def get_attendance_by_student(student_id: int, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await attendance_service.get_attendance_by_student(db, student_id)


@router.get("/summary/{student_id}", response_model=AttendanceSummary)
async def get_summary(student_id: int, course_id: int, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await attendance_service.get_attendance_summary(db, student_id, course_id)


@router.get("/low-attendance")
async def get_low_attendance(threshold: float = 75.0, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    return await attendance_service.get_low_attendance_students(db, threshold)


@router.put("/{attendance_id}", response_model=AttendanceResponse)
async def update_attendance(attendance_id: int, attendance_data: AttendanceUpdate, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    from app.models.attendance import Attendance
    from sqlalchemy import select
    result = await db.execute(select(Attendance).where(Attendance.id == attendance_id))
    attendance = result.scalar_one_or_none()
    if not attendance:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Attendance record not found")
    update_obj = attendance_data.dict(exclude_unset=True)
    for key, value in update_obj.items():
        setattr(attendance, key, value)
    await db.commit()
    await db.refresh(attendance)
    return attendance
