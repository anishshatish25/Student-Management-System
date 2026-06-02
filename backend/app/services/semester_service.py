from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.semester import Semester
from app.models.student import Student
from app.schemas.semester import SemesterCreate, SemesterUpdate
from fastapi import HTTPException, status


async def create_semester(db: AsyncSession, semester_data: SemesterCreate) -> Semester:
    result = await db.execute(select(Student).where(Student.id == semester_data.student_id))
    if not result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )
    
    result = await db.execute(
        select(Semester).where(
            (Semester.student_id == semester_data.student_id) &
            (Semester.semester_number == semester_data.semester_number)
        )
    )
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Semester record already exists for this student"
        )
    
    new_semester = Semester(
        student_id=semester_data.student_id,
        semester_number=semester_data.semester_number,
        academic_year=semester_data.academic_year,
        result=semester_data.result,
        backlog_count=semester_data.backlog_count
    )
    db.add(new_semester)
    await db.commit()
    await db.refresh(new_semester)
    return new_semester


async def get_semesters_by_student(db: AsyncSession, student_id: int) -> list:
    result = await db.execute(select(Student).where(Student.id == student_id))
    if not result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )
    
    result = await db.execute(select(Semester).where(Semester.student_id == student_id))
    return result.scalars().all()


async def get_all_semesters(db: AsyncSession, skip: int = 0, limit: int = 10, academic_year: str = None) -> list:
    query = select(Semester)
    
    if academic_year:
        query = query.where(Semester.academic_year == academic_year)
    
    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()


async def update_semester(db: AsyncSession, semester_id: int, semester_data: SemesterUpdate) -> Semester:
    result = await db.execute(select(Semester).where(Semester.id == semester_id))
    semester = result.scalar_one_or_none()
    
    if not semester:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Semester not found"
        )
    
    update_data = semester_data.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(semester, key, value)
    
    await db.commit()
    await db.refresh(semester)
    return semester


async def get_semester_stats(db: AsyncSession, academic_year: str) -> dict:
    result = await db.execute(select(Semester).where(Semester.academic_year == academic_year))
    semesters = result.scalars().all()
    
    pass_count = len([s for s in semesters if s.result == "pass"])
    fail_count = len([s for s in semesters if s.result == "fail"])
    pending_count = len([s for s in semesters if s.result == "pending"])
    
    return {
        "pass_count": pass_count,
        "fail_count": fail_count,
        "pending_count": pending_count,
        "total": len(semesters)
    }
