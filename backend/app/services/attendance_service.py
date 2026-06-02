from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import date
from app.models.attendance import Attendance
from app.models.student import Student
from app.models.course import Course
from app.schemas.attendance import AttendanceCreate, AttendanceUpdate, AttendanceSummary
from fastapi import HTTPException, status


async def mark_attendance(db: AsyncSession, attendance_data: AttendanceCreate) -> Attendance:
    result = await db.execute(select(Student).where(Student.id == attendance_data.student_id))
    if not result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )
    
    result = await db.execute(select(Course).where(Course.id == attendance_data.course_id))
    if not result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )
    
    new_attendance = Attendance(
        student_id=attendance_data.student_id,
        course_id=attendance_data.course_id,
        date=attendance_data.date,
        status=attendance_data.status,
        marked_by=attendance_data.marked_by,
        remarks=attendance_data.remarks
    )
    db.add(new_attendance)
    await db.commit()
    await db.refresh(new_attendance)
    return new_attendance


async def get_attendance_by_student(db: AsyncSession, student_id: int, course_id: int = None) -> list:
    result = await db.execute(select(Student).where(Student.id == student_id))
    if not result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )
    
    query = select(Attendance).where(Attendance.student_id == student_id)
    if course_id:
        query = query.where(Attendance.course_id == course_id)
    
    result = await db.execute(query)
    return result.scalars().all()


async def get_attendance_summary(db: AsyncSession, student_id: int, course_id: int) -> AttendanceSummary:
    result = await db.execute(select(Student).where(Student.id == student_id))
    if not result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )
    
    result = await db.execute(
        select(Attendance).where(
            (Attendance.student_id == student_id) &
            (Attendance.course_id == course_id)
        )
    )
    attendance_records = result.scalars().all()
    
    total_classes = len(attendance_records)
    present = len([a for a in attendance_records if a.status == "present"])
    absent = len([a for a in attendance_records if a.status == "absent"])
    late = len([a for a in attendance_records if a.status == "late"])
    
    percentage = (present / total_classes * 100) if total_classes > 0 else 0
    
    return AttendanceSummary(
        student_id=student_id,
        course_id=course_id,
        total_classes=total_classes,
        present=present,
        absent=absent,
        late=late,
        percentage=percentage
    )


async def get_all_attendance(db: AsyncSession, date_filter: date = None, course_id: int = None, skip: int = 0, limit: int = 100) -> list:
    query = select(Attendance)
    
    if date_filter:
        query = query.where(Attendance.date == date_filter)
    if course_id:
        query = query.where(Attendance.course_id == course_id)
    
    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()


async def get_low_attendance_students(db: AsyncSession, threshold: float = 75.0) -> list:
    result = await db.execute(select(Attendance))
    all_attendance = result.scalars().all()
    
    student_records = {}
    for record in all_attendance:
        if record.student_id not in student_records:
            student_records[record.student_id] = {"present": 0, "total": 0}
        student_records[record.student_id]["total"] += 1
        if record.status == "present":
            student_records[record.student_id]["present"] += 1
    
    low_attendance_students = []
    for student_id, data in student_records.items():
        percentage = (data["present"] / data["total"] * 100) if data["total"] > 0 else 0
        if percentage < threshold:
            result = await db.execute(select(Student).where(Student.id == student_id))
            student = result.scalar_one_or_none()
            if student:
                low_attendance_students.append({
                    "student_id": student_id,
                    "student_name": student.name,
                    "percentage": percentage,
                    "present": data["present"],
                    "total": data["total"]
                })
    
    return low_attendance_students
