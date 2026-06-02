from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional


class CourseCreate(BaseModel):
    course_code: str
    course_name: str
    department: str
    semester_number: int
    credits: int
    faculty_name: str
    faculty_email: EmailStr
    max_students: int = 60


class CourseUpdate(BaseModel):
    course_code: Optional[str] = None
    course_name: Optional[str] = None
    department: Optional[str] = None
    semester_number: Optional[int] = None
    credits: Optional[int] = None
    faculty_name: Optional[str] = None
    faculty_email: Optional[EmailStr] = None
    max_students: Optional[int] = None


class CourseResponse(BaseModel):
    id: int
    course_code: str
    course_name: str
    department: str
    semester_number: int
    credits: int
    faculty_name: str
    faculty_email: str
    max_students: int
    created_at: datetime

    class Config:
        from_attributes = True
