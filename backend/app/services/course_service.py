from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.course import Course
from app.schemas.course import CourseCreate, CourseUpdate
from fastapi import HTTPException, status


async def create_course(db: AsyncSession, course_data: CourseCreate) -> Course:
    result = await db.execute(select(Course).where(Course.course_code == course_data.course_code))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Course code already exists"
        )
    
    new_course = Course(
        course_code=course_data.course_code,
        course_name=course_data.course_name,
        department=course_data.department,
        semester_number=course_data.semester_number,
        credits=course_data.credits,
        faculty_name=course_data.faculty_name,
        faculty_email=course_data.faculty_email,
        max_students=course_data.max_students
    )
    db.add(new_course)
    await db.commit()
    await db.refresh(new_course)
    return new_course


async def get_all_courses(db: AsyncSession, skip: int = 0, limit: int = 10, department: str = None, semester_number: int = None) -> list:
    query = select(Course)
    
    if department:
        query = query.where(Course.department == department)
    if semester_number:
        query = query.where(Course.semester_number == semester_number)
    
    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()


async def get_course_by_id(db: AsyncSession, course_id: int) -> Course:
    result = await db.execute(select(Course).where(Course.id == course_id))
    course = result.scalar_one_or_none()
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )
    return course


async def update_course(db: AsyncSession, course_id: int, course_data: CourseUpdate) -> Course:
    course = await get_course_by_id(db, course_id)
    
    update_data = course_data.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(course, key, value)
    
    await db.commit()
    await db.refresh(course)
    return course


async def delete_course(db: AsyncSession, course_id: int):
    course = await get_course_by_id(db, course_id)
    await db.delete(course)
    await db.commit()
    return {"message": "Course deleted"}
