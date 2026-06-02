from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class SemesterCreate(BaseModel):
    student_id: int
    semester_number: int  # 1-8
    academic_year: str
    result: str = "pending"
    backlog_count: int = 0


class SemesterUpdate(BaseModel):
    student_id: Optional[int] = None
    semester_number: Optional[int] = None
    academic_year: Optional[str] = None
    cgpa: Optional[float] = None
    sgpa: Optional[float] = None
    total_credits: Optional[int] = None
    earned_credits: Optional[int] = None
    result: Optional[str] = None
    backlog_count: Optional[int] = None


class SemesterResponse(BaseModel):
    id: int
    student_id: int
    semester_number: int
    academic_year: str
    cgpa: Optional[float]
    sgpa: Optional[float]
    total_credits: Optional[int]
    earned_credits: Optional[int]
    result: str
    backlog_count: int
    created_at: datetime

    class Config:
        from_attributes = True
