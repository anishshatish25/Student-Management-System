from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import contains_eager
from app.models.student import Student
from app.schemas.student import StudentCreate, StudentUpdate
from fastapi import HTTPException, status


async def create_student(db: AsyncSession, student_data: StudentCreate) -> Student:
    result = await db.execute(select(Student).where(Student.email == student_data.email))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Student email already exists"
        )
    
    new_student = Student(
        name=student_data.name,
        age=student_data.age,
        gender=student_data.gender,
        department=student_data.department,
        year=student_data.year,
        section=student_data.section,
        email=student_data.email,
        phone=student_data.phone,
        address=student_data.address,
        blood_group=student_data.blood_group,
        guardian_name=student_data.guardian_name,
        guardian_phone=student_data.guardian_phone
    )
    db.add(new_student)
    await db.commit()
    await db.refresh(new_student)
    return new_student


async def get_all_students(db: AsyncSession, skip: int = 0, limit: int = 10, department: str = None, search: str = None) -> list:
    query = select(Student).where(Student.is_active == True)
    
    if department:
        query = query.where(Student.department == department)
    if search:
        query = query.where(Student.name.ilike(f"%{search}%"))
    
    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()


async def get_student_by_id(db: AsyncSession, student_id: int) -> Student:
    result = await db.execute(select(Student).where(Student.id == student_id))
    student = result.scalar_one_or_none()
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )
    return student


async def update_student(db: AsyncSession, student_id: int, student_data: StudentUpdate) -> Student:
    student = await get_student_by_id(db, student_id)
    
    update_data = student_data.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(student, key, value)
    
    await db.commit()
    await db.refresh(student)
    return student


async def delete_student(db: AsyncSession, student_id: int):
    student = await get_student_by_id(db, student_id)
    student.is_active = False
    await db.commit()
    return {"message": "Student deactivated"}


async def get_student_stats(db: AsyncSession) -> dict:
    result = await db.execute(select(Student))
    all_students = result.scalars().all()
    
    total = len(all_students)
    active = len([s for s in all_students if s.is_active])
    
    by_department = {}
    by_gender = {"male": 0, "female": 0, "other": 0}
    for student in all_students:
        if student.is_active:
            by_department[student.department] = by_department.get(student.department, 0) + 1
            
            gender_lower = student.gender.strip().lower()
            if "female" in gender_lower:
                by_gender["female"] += 1
            elif "male" in gender_lower:
                by_gender["male"] += 1
            else:
                by_gender["other"] += 1
    
    return {
        "total": total,
        "active": active,
        "by_department": by_department,
        "by_gender": by_gender
    }
